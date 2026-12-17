// This stand-in speaks only to the test server over a random loopback port.
// Its answers are scripted. No runtime settings, credentials or real queue are used.
import { createServer, request as httpRequest } from 'node:http';
import { once } from 'node:events';
import { configureModel } from '../model.mjs';
import { localServer } from '../server.mjs';

export const completion = value => ({
  done: true, done_reason: 'stop',
  message: {role:'assistant', content:JSON.stringify(value)}
});
export const answered = (answer,sources) => completion({status:'answer',answer,sources});
export const abstain = () => completion({status:'unknown',answer:'',sources:[]});
export const qwenConfig = {TALK_PROVIDER:'qwen', TALK_MODEL:'qwen3-4b'};
export const numberedFacts = payload => JSON.parse(payload.system.split('\nReviewed facts: ')[1]);
export function qwenAnswer(payload, answer, topics) {
  const facts = numberedFacts(payload);
  const ids = topics.map(topic => facts.find(item => item.topic === topic)?.id);
  return {text:ids.join(',') + '|' + answer};
}

export async function mockSite({timeoutMs = 1500, save, config} = {}) {
  const fixture = {
    calls: [], saved: [], targets: [],
    reply: config?.TALK_PROVIDER === 'qwen' ? () => ({text:'UNKNOWN'}) : abstain
  };
  const provider = createServer(async (req,res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const payload = JSON.parse(body);
    fixture.calls.push({path:req.url, method:req.method, headers:req.headers, payload});
    const result = await fixture.reply(payload,res);
    if (res.writableEnded || res.destroyed || result === undefined) return;
    res.writeHead(200,{'Content-Type':'application/json'});
    res.end(typeof result === 'string' ? result : JSON.stringify(result));
  }).listen(0,'127.0.0.1');
  await once(provider, 'listening');
  const port = provider.address().port;
  if (!port || [4392,11434].includes(port)) throw new Error('Expected a dedicated temporary port');
  // Record the intended destination, but ONLY ever connect to our temporary mock.
  const request = ({hostname,port:intended,path,headers,method,signal}, receive) => {
    fixture.targets.push({hostname,port:intended,path});
    return httpRequest({hostname:'127.0.0.1',port,agent:false,path,headers,method,signal}, receive);
  };
  const model = configureModel(config ?? {TALK_PROVIDER:'ollama',TALK_MODEL:'fixture'}, {request,timeoutMs});
  const server = localServer(save ?? (text => fixture.saved.push(text)), model).listen(0,'127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const post = (path,data,from=origin,signal) => fetch(origin+path, {
    method:'POST', headers:{origin:from,'Content-Type':'application/json'}, body:JSON.stringify(data), signal
  });
  return Object.assign(fixture, {
    origin, post,
    ask: (question,previousTopics=[],signal) => post('/api/talk', {
      question,previousTopics,modelConsent:true,consentProvider:model?.provider
    },origin,signal),
    close() {
      for (const host of [server,provider]) {
        host.close();
        host.closeAllConnections();
      }
    }
  });
}
