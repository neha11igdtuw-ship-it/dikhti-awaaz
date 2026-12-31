// Every language lives on the phone, so nothing has to be downloaded at the station.
// {p} platform or counter, {f} old platform, {d} minutes, {n} number.
export const TRAINS = {
  12002: ['Bhopal Shatabdi', 'भोपाल शताब्दी'],
  12004: ['Lucknow Shatabdi', 'लखनऊ शताब्दी'],
  12301: ['Howrah Rajdhani', 'हावड़ा राजधानी'],
  12425: ['Jammu Rajdhani', 'जम्मू राजधानी'],
  12622: ['Tamil Nadu Express', 'तमिलनाडु एक्सप्रेस'],
  12626: ['Kerala Express', 'केरल एक्सप्रेस'],
  12952: ['Mumbai Rajdhani', 'मुंबई राजधानी'],
  22436: ['Vande Bharat, Varanasi', 'वंदे भारत, वाराणसी'],
};
export const LANGS = {
  hi: { ui: { wait: 'घोषणा का इंतज़ार', hint: 'स्टेशन पर घोषणा होते ही यहाँ दिखेगी।', listen: 'माइक से सुनें', stop: 'सुन रहा है। रोकें', read: 'बोलकर सुनाएँ', mine: 'मेरी गाड़ी', lang: 'भाषा' },
    name: 'हिन्दी', voice: 'hi-IN', platform: 'प्लेटफ़ॉर्म', counter: 'काउंटर', token: 'टोकन', mins: 'मिनट', old: 'पुरानी रिकॉर्डिंग। इस पर ध्यान न दें।', check: 'बोर्ड पर भी देख लें',
    ARRIVING: ['गाड़ी आ रही है', 'प्लेटफ़ॉर्म {p} पर आ रही है।'], PLATFORM: ['प्लेटफ़ॉर्म बदला', 'अब प्लेटफ़ॉर्म {f} के बजाय {p} पर आएगी।'],
    DELAYED: ['गाड़ी देर से', '{d} मिनट देर से चल रही है।'], DEPARTING: ['गाड़ी छूट रही है', 'प्लेटफ़ॉर्म {p} से छूटने वाली है।'],
    CANCELLED: ['गाड़ी रद्द', 'आज रद्द है।'], TOKEN: ['आपकी बारी', 'टोकन {n}, काउंटर {p} पर आएँ।'] },
  en: { ui: { wait: 'Waiting for an announcement', hint: 'It will appear here when the station plays one.', listen: 'Listen with microphone', stop: 'Listening. Tap to stop', read: 'Read aloud', mine: 'My train', lang: 'Language' },
    name: 'English', voice: 'en-IN', platform: 'Platform', counter: 'Counter', token: 'Token', mins: 'min', old: 'Old recording. Ignore it.', check: 'Check the board too',
    ARRIVING: ['Arriving', 'Arriving at platform {p}.'], PLATFORM: ['Platform changed', 'Now coming to platform {p}, not {f}.'],
    DELAYED: ['Delayed', 'Running {d} minutes late.'], DEPARTING: ['Departing', 'About to leave from platform {p}.'],
    CANCELLED: ['Cancelled', 'Cancelled today.'], TOKEN: ['Your turn', 'Token {n}, please go to counter {p}.'] },
  pa: { ui: { wait: 'ਐਲਾਨ ਦੀ ਉਡੀਕ', hint: 'ਸਟੇਸ਼ਨ ਉੱਤੇ ਐਲਾਨ ਹੁੰਦੇ ਹੀ ਇੱਥੇ ਦਿਸੇਗਾ।', listen: 'ਮਾਈਕ ਨਾਲ ਸੁਣੋ', stop: 'ਸੁਣ ਰਿਹਾ ਹੈ। ਰੋਕੋ', read: 'ਬੋਲ ਕੇ ਸੁਣਾਓ', mine: 'ਮੇਰੀ ਗੱਡੀ', lang: 'ਭਾਸ਼ਾ' },
    name: 'ਪੰਜਾਬੀ', voice: 'pa-IN', platform: 'ਪਲੇਟਫਾਰਮ', counter: 'ਕਾਊਂਟਰ', token: 'ਟੋਕਨ', mins: 'ਮਿੰਟ', old: 'ਪੁਰਾਣੀ ਰਿਕਾਰਡਿੰਗ। ਧਿਆਨ ਨਾ ਦਿਓ।', check: 'ਬੋਰਡ ਵੀ ਵੇਖੋ',
    ARRIVING: ['ਗੱਡੀ ਆ ਰਹੀ ਹੈ', 'ਪਲੇਟਫਾਰਮ {p} ਉੱਤੇ ਆ ਰਹੀ ਹੈ।'], PLATFORM: ['ਪਲੇਟਫਾਰਮ ਬਦਲਿਆ', 'ਹੁਣ ਪਲੇਟਫਾਰਮ {f} ਦੀ ਥਾਂ {p} ਉੱਤੇ ਆਵੇਗੀ।'],
    DELAYED: ['ਗੱਡੀ ਲੇਟ', '{d} ਮਿੰਟ ਲੇਟ ਚੱਲ ਰਹੀ ਹੈ।'], DEPARTING: ['ਗੱਡੀ ਚੱਲਣ ਵਾਲੀ ਹੈ', 'ਪਲੇਟਫਾਰਮ {p} ਤੋਂ ਚੱਲਣ ਵਾਲੀ ਹੈ।'],
    CANCELLED: ['ਗੱਡੀ ਰੱਦ', 'ਅੱਜ ਰੱਦ ਹੈ।'], TOKEN: ['ਤੁਹਾਡੀ ਵਾਰੀ', 'ਟੋਕਨ {n}, ਕਾਊਂਟਰ {p} ਉੱਤੇ ਆਓ।'] },
  bn: { ui: { wait: 'ঘোষণার অপেক্ষা', hint: 'স্টেশনে ঘোষণা হলেই এখানে দেখা যাবে।', listen: 'মাইকে শুনুন', stop: 'শুনছে। থামান', read: 'পড়ে শোনান', mine: 'আমার ট্রেন', lang: 'ভাষা' },
    name: 'বাংলা', voice: 'bn-IN', platform: 'প্ল্যাটফর্ম', counter: 'কাউন্টার', token: 'টোকেন', mins: 'মিনিট', old: 'পুরনো রেকর্ডিং। উপেক্ষা করুন।', check: 'বোর্ডও দেখে নিন',
    ARRIVING: ['ট্রেন আসছে', 'প্ল্যাটফর্ম {p}-এ আসছে।'], PLATFORM: ['প্ল্যাটফর্ম বদল', 'এখন প্ল্যাটফর্ম {f}-এর বদলে {p}-এ আসবে।'],
    DELAYED: ['ট্রেন দেরিতে', '{d} মিনিট দেরিতে চলছে।'], DEPARTING: ['ট্রেন ছাড়ছে', 'প্ল্যাটফর্ম {p} থেকে ছাড়তে চলেছে।'],
    CANCELLED: ['ট্রেন বাতিল', 'আজ বাতিল।'], TOKEN: ['আপনার পালা', 'টোকেন {n}, কাউন্টার {p}-এ আসুন।'] },
  ta: { ui: { wait: 'அறிவிப்புக்காகக் காத்திருக்கிறது', hint: 'நிலையத்தில் அறிவிப்பு வந்ததும் இங்கே தெரியும்.', listen: 'மைக்கில் கேட்கவும்', stop: 'கேட்கிறது. நிறுத்து', read: 'வாசித்துக் காட்டு', mine: 'என் ரயில்', lang: 'மொழி' },
    name: 'தமிழ்', voice: 'ta-IN', platform: 'நடைமேடை', counter: 'கவுண்டர்', token: 'டோக்கன்', mins: 'நிமிடம்', old: 'பழைய பதிவு. புறக்கணிக்கவும்.', check: 'பலகையையும் பாருங்கள்',
    ARRIVING: ['ரயில் வருகிறது', 'நடைமேடை {p}-க்கு வருகிறது.'], PLATFORM: ['நடைமேடை மாற்றம்', 'நடைமேடை {f}-க்குப் பதிலாக {p}-க்கு வரும்.'],
    DELAYED: ['ரயில் தாமதம்', '{d} நிமிடம் தாமதமாக இயங்குகிறது.'], DEPARTING: ['ரயில் புறப்படுகிறது', 'நடைமேடை {p}-இலிருந்து புறப்பட உள்ளது.'],
    CANCELLED: ['ரயில் ரத்து', 'இன்று ரத்து.'], TOKEN: ['உங்கள் முறை', 'டோக்கன் {n}, கவுண்டர் {p}-க்கு வரவும்.'] },
};
export function render(msg, code) {
  const L = LANGS[code] ?? LANGS.hi, [title, line] = L[msg.type];
  const fill = (s) => s.replace('{p}', msg.platform).replace('{f}', msg.from).replace('{d}', msg.delay).replace('{n}', msg.number);
  const isToken = msg.type === 'TOKEN', names = TRAINS[msg.number];
  const who = isToken ? `${L.token} ${msg.number}` : `${msg.number}${names ? ' ' + names[code === 'hi' ? 1 : 0] : ''}`;
  const sign = msg.type === 'DELAYED' ? { label: L.mins, value: `+${msg.delay}` }
    : msg.type === 'CANCELLED' ? { label: '', value: '✕' }
    : { label: isToken ? L.counter : L.platform, value: String(msg.platform) };
  return { title, line: fill(line), who, sign, spoken: isToken ? fill(line) : `${who}. ${fill(line)}`, voice: L.voice, old: L.old, check: L.check };
}
