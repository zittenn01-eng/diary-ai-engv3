export type EmotionType = 'joy' | 'calm' | 'anxious' | 'sad' | 'angry';

export interface AnalysisResult {
  emotion: EmotionType;
  emoji: string;
  label: string;
  description: string;
  percentages: Record<EmotionType, number>;
  feedback: string;
}

export function analyzeDiary(text: string): AnalysisResult {
  const normalized = text.toLowerCase();

  // Simple keyword matching for demo
  let emotion: EmotionType = 'calm';

  const sadKeywords = ['슬프', '눈물', '우울', '힘들', '아프', '외롭', '속상', '지친', '지치'];
  const angryKeywords = ['화나', '짜증', '열받', '화가', '미운', '밉다', '억울', '답답', '분하'];
  const anxiousKeywords = ['불안', '걱정', '두렵', '긴장', '초조', '떨려', '어떡하지', '무서'];
  const joyKeywords = ['기쁘', '행복', '즐겁', '신나', '좋다', '좋았', '감사', '뿌듯', '웃음'];

  const countMatches = (keywords: string[]) => 
    keywords.reduce((acc, keyword) => acc + (normalized.split(keyword).length - 1), 0);

  const scores = {
    sad: countMatches(sadKeywords),
    angry: countMatches(angryKeywords),
    anxious: countMatches(anxiousKeywords),
    joy: countMatches(joyKeywords),
    calm: 0.5 // Default baseline score for calm
  };

  // Determine dominant emotion
  let maxScore = scores.calm;
  if (scores.sad > maxScore) { emotion = 'sad'; maxScore = scores.sad; }
  if (scores.angry > maxScore) { emotion = 'angry'; maxScore = scores.angry; }
  if (scores.anxious > maxScore) { emotion = 'anxious'; maxScore = scores.anxious; }
  if (scores.joy > maxScore) { emotion = 'joy'; maxScore = scores.joy; }

  // Generate some realistic-looking percentage breakdown
  const percentages: Record<EmotionType, number> = {
    joy: 10,
    calm: 15,
    anxious: 10,
    sad: 10,
    angry: 10,
  };

  // Give the dominant emotion a higher percentage
  percentages[emotion] = 60 + Math.floor(Math.random() * 15);
  // Distribute the remaining percentage
  let remaining = 100 - percentages[emotion];
  const otherEmotions = (Object.keys(percentages) as EmotionType[]).filter(e => e !== emotion);
  otherEmotions.forEach((e, idx) => {
    if (idx === otherEmotions.length - 1) {
      percentages[e] = remaining;
    } else {
      const share = Math.floor(Math.random() * (remaining / (otherEmotions.length - idx)));
      percentages[e] = share;
      remaining -= share;
    }
  });

  const emotionData: Record<EmotionType, { emoji: string; label: string; description: string; feedbackTemplates: string[] }> = {
    joy: {
      emoji: '😊',
      label: '기쁨',
      description: '마음 가득 긍정적인 에너지가 피어나고 있습니다.',
      feedbackTemplates: [
        "오늘 하루는 따뜻하고 행복한 순간들로 가득 찼던 것 같아요. 적어주신 글 속에서 기쁨과 감사함의 에너지가 고스란히 전해집니다. 이 좋은 감정을 마음껏 만끽하며 오늘 하루를 기분 좋게 마무리하시길 바랍니다.",
        "기분 좋은 생각과 만족스러운 감정이 돋보이는 일기입니다. 긍정적인 순간을 기록으로 남기는 것은 마음의 면역력을 높여줍니다. 스스로를 격려하며 이 흐름을 이어나가 보세요!"
      ]
    },
    calm: {
      emoji: '😌',
      label: '평온',
      description: '호수처럼 맑고 잔잔하게 감정이 조율된 상태입니다.',
      feedbackTemplates: [
        "특별히 요동치는 감정 없이 차분하고 평온하게 하루를 정리하셨군요. 일상의 잔잔한 흐름을 응시하고 기록하는 것은 마음을 치유하는 좋은 습관입니다. 평화로운 휴식의 시간을 누리시길 바랄게요.",
        "자극적이지 않지만 속이 꽉 찬 편안함이 느껴지는 글입니다. 어지러운 생각들을 가라앉히고 오롯이 '지금 이 순간'에 집중하고 계시네요. 아주 훌륭한 마음 챙김입니다."
      ]
    },
    anxious: {
      emoji: '😰',
      label: '불안',
      description: '앞으로의 불확실성에 대한 긴장과 우려가 보입니다.',
      feedbackTemplates: [
        "생각이 많아지고 마음 한구석이 서성이는 듯한 느낌을 겪고 계시는군요. 불안은 다가올 일에 대비하려는 자연스러운 방어기제입니다. 숨을 한 번 깊게 들이쉬고 내쉬며, 오늘 할 수 있는 일들에 작게 집중해 보는 것은 어떨까요?",
        "앞날에 대한 걱정이나 부담감이 글에 묻어납니다. 너무 많은 짐을 혼자 짊어지려고 하지 마세요. '지금 내가 통제할 수 있는 것'에만 주의를 기울이는 것이 불안을 덜어내는 데 도움을 줄 것입니다."
      ]
    },
    sad: {
      emoji: '😢',
      label: '슬픔',
      description: '마음이 조금 가라앉아 있고 따뜻한 위로가 필요합니다.',
      feedbackTemplates: [
        "오늘 마음이 많이 허전하고 쓸쓸하셨겠어요. 힘든 감정을 부정하지 않고, 이렇게 솔직하게 글로 풀어내신 것만으로도 감정 정리의 큰 첫걸음입니다. 스스로에게 듬뿍 다정해지는 밤이 되기를 바랄게요.",
        "마음의 에너지가 다소 침체되어 있고 슬픔이 엿보입니다. 이럴 때는 억지로 밝아지려 애쓰기보다는 슬픔을 온전히 인정해 주는 것이 필요합니다. 따뜻한 차 한 잔 마시며 푹 쉬어 가세요."
      ]
    },
    angry: {
      emoji: '😡',
      label: '분노',
      description: '무언가 억눌려 있거나 강한 답답함이 느껴집니다.',
      feedbackTemplates: [
        "마음속에 일렁이는 답답함과 거친 화가 고스란히 적혀 있습니다. 때로는 참는 것보다 이렇게 글로써 마음에 쌓인 응어리를 쏟아내는 것이 매우 중요합니다. 분노 뒤에 숨은 진짜 속마음(서운함, 피로 등)이 무엇이었는지 천천히 되짚어보시면 좋습니다.",
        "화나고 짜증 나는 마음을 있는 그대로 잘 표출해 주셨습니다. 그만큼 애쓰고 노력했으나 뜻대로 되지 않아 속상했던 마음이 반영된 듯합니다. 오늘 일어난 불편한 상황들과 조금 거리를 두고 잠시 숨을 고르며 안정을 되찾아 보세요."
      ]
    }
  };

  const currentEmotion = emotionData[emotion];
  const randomTemplate = currentEmotion.feedbackTemplates[Math.floor(Math.random() * currentEmotion.feedbackTemplates.length)];

  return {
    emotion,
    emoji: currentEmotion.emoji,
    label: currentEmotion.label,
    description: currentEmotion.description,
    percentages,
    feedback: randomTemplate
  };
}
