import {sequence} from '../src/data/course.js';

const solutions = {
  "js-intro": {
    "choice": 1,
    "output": "Salom, dunyo!"
  },
  "variables": {
    "choice": 2,
    "output": "55"
  },
  "conditions": {
    "choice": 0,
    "output": "O‘tdi"
  },
  "functions": {
    "choice": 1,
    "output": "12\n18"
  },
  "arrays": {
    "choice": 0,
    "output": "yashil"
  },
  "dom": {
    "choice": 2,
    "output": "Tayyor"
  }
};
function outputMatches(lesson, output) {
  if (typeof output !== 'string') return false;
  const text = output.trim().replace(/\r\n/g, '\n');
  if (lesson === 'js-intro') return /^salom[ \t]*,?[ \t]+dunyo[!.]?$/iu.test(text);
  const normalizeQuotes = value => value.replace(/[‘’ʻʼ`]/g, "'");
  return normalizeQuotes(text) === normalizeQuotes(solutions[lesson].output);
}

export const emptyState = () => ({ index: 0, started: false, quiz: false, code: false, failures: 0, until: 0, version: 0 });

export function advance(previous, input, time = Date.now()) {
  const state = {...previous};
  const current = sequence[state.index];
  if (!current || input.lesson !== current) throw Error('Avval joriy darsni tugating.');
  if (state.until > time) throw Error('Kutish vaqti tugagach qayta urining.');
  if (state.until) Object.assign(state, {until: 0, failures: 0});
  let feedback;
  if (input.action === 'start') {
    state.started = true;
  } else if (!state.started) {
    throw Error('Avval darsni o‘qing va Tugatdim tugmasini bosing.');
  } else if (input.action === 'answer') {
    state.quiz ||= input.choice === solutions[current].choice;
    feedback = state.quiz ? 'Javob to‘g‘ri.' : 'Javob xato. Yana tanlang.';
  } else if (input.action === 'submit' && !state.code) {
    state.code = input.error === false && outputMatches(current, input.output);
    feedback = state.code ? 'Kod topshirig‘i bajarildi.' : 'Kutilgan natija: ' + solutions[current].output;
    if (!state.code && ++state.failures >= 3) state.until = time + 30 * 60_000;
  } else throw Error('Bu amal hozir mavjud emas.');
  if (state.quiz && state.code) Object.assign(state, emptyState(), { index: previous.index + 1 });
  state.version = previous.version + 1;
  return {state, feedback};
}

export async function mountAssessment(router, db) {
  const records = db.collection('course_progress');
  await records.updateMany(
    {'state.index': 0, 'state.failures': {$gt: 0}, greetingRulesUpdated: {$ne: true}},
    {$set: {'state.failures': 0, 'state.until': 0, greetingRulesUpdated: true}, $inc: {'state.version': 1}}
  );
  router.use('/course', (req,res,next) => req.user ? next() : res.status(401).json({error:'Hisobga kiring.'}));
  router.get('/course', async(req,res) => {
    const record = await records.findOne({_id:req.user.id});
    res.json({state: record?.state ?? emptyState(), time:Date.now()});
  });
  router.post('/course', async(req,res) => {
    const key = {_id:req.user.id};
    const record = await records.findOne(key);
    const state = record?.state ?? emptyState();
    const conflict = async () => res.status(409).json({state:(await records.findOne(key))?.state ?? emptyState(), time:Date.now(), error:'Natijalar yangilandi. Holatni tekshiring.'});
    if (req.body?.version !== state.version) return conflict();
    let result;
    try { result = advance(state, req.body); }
    catch (e) { return res.status(400).json({state, error:e.message, time:Date.now()}); }
    try {
      const updated = await records.updateOne({...key,'state.version':state.version}, {$set:{state:result.state, greetingRulesUpdated:true}}, {upsert:!record});
      if (!updated.matchedCount && !updated.upsertedCount) return conflict();
    } catch(e) { if(e.code === 11000) return conflict(); throw e; }
    res.json({...result, time:Date.now()});
  });
}
