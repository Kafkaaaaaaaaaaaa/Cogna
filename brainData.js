// Anatomically grounded brain regions, functional pathways, emotion analyzer,
// and contextual explanation engine for the Human Brain Emotion Simulator.

window.BrainData = (() => {
const BRAIN_REGIONS = {
  pfc: {
    id: 'pfc',
    name: 'Prefrontal Cortex',
    shortName: 'PFC',
    category: 'Executive & Regulation',
    color: '#38bdf8',
    rgb: [56, 189, 248],
    lobe: 'Frontal Lobe',
    hemispheres: [
      { x: -0.34, y: 0.24, z: 0.98 },
      { x: 0.34, y: 0.24, z: 0.98 },
    ],
    radius: 0.34,
    isDeep: false,
    chemicals: ['Dopamine', 'Norepinephrine', 'GABA'],
    baselineRole:
      'Plans ahead, regulates raw emotions from the amygdala, weighs decisions, and shapes pride, self-talk, and impulse control.',
    layer: 4,
  },
  acc: {
    id: 'acc',
    name: 'Anterior Cingulate Cortex',
    shortName: 'ACC',
    category: 'Emotion & Effort',
    color: '#fb7185',
    rgb: [251, 113, 133],
    lobe: 'Medial Frontal / Limbic',
    hemispheres: [
      { x: -0.1, y: 0.32, z: 0.48 },
      { x: 0.1, y: 0.32, z: 0.48 },
    ],
    radius: 0.2,
    isDeep: true,
    chemicals: ['Glutamate', 'Dopamine', 'Endorphins'],
    baselineRole:
      'Monitors emotional conflict, empathy, social pain, grit, and the effort needed to push through discomfort or error.',
    layer: 3,
  },
  amygdala: {
    id: 'amygdala',
    name: 'Amygdala',
    shortName: 'Amygdala',
    category: 'Core Emotion',
    color: '#ff3b6b',
    rgb: [255, 59, 107],
    lobe: 'Deep Limbic (Medial Temporal)',
    hemispheres: [
      { x: -0.31, y: -0.14, z: 0.16 },
      { x: 0.31, y: -0.14, z: 0.16 },
    ],
    radius: 0.14,
    isDeep: true,
    chemicals: ['Adrenaline', 'Cortisol', 'Norepinephrine'],
    baselineRole:
      'Emotional alarm and salience detector—tags experiences as thrilling, threatening, urgent, frightening, or deeply meaningful.',
    layer: 2,
  },
  hippocampus: {
    id: 'hippocampus',
    name: 'Hippocampus',
    shortName: 'Hippocampus',
    category: 'Memory & Context',
    color: '#c084fc',
    rgb: [192, 132, 252],
    lobe: 'Deep Limbic (Medial Temporal)',
    hemispheres: [
      { x: -0.3, y: -0.18, z: -0.16 },
      { x: 0.3, y: -0.18, z: -0.16 },
    ],
    radius: 0.16,
    isDeep: true,
    chemicals: ['Acetylcholine', 'Glutamate', 'Serotonin'],
    baselineRole:
      'Weaves memories, places, and context into your feelings—driving nostalgia, learning, spatial maps, and emotional flashbacks.',
    layer: 2,
  },
  nacc: {
    id: 'nacc',
    name: 'Nucleus Accumbens',
    shortName: 'Reward Hub',
    category: 'Reward & Motivation',
    color: '#fbbf24',
    rgb: [251, 191, 36],
    lobe: 'Ventral Striatum (Deep)',
    hemispheres: [
      { x: -0.16, y: -0.02, z: 0.34 },
      { x: 0.16, y: -0.02, z: 0.34 },
    ],
    radius: 0.13,
    isDeep: true,
    chemicals: ['Dopamine', 'Endorphins', 'Opioids'],
    baselineRole:
      'The core reward and desire circuit—drives motivation, joy, craving, excitement, anticipation, and the "runner\'s high."',
    layer: 3,
  },
  insula: {
    id: 'insula',
    name: 'Insular Cortex',
    shortName: 'Insula',
    category: 'Body Feeling & Gut',
    color: '#a78bfa',
    rgb: [167, 139, 250],
    lobe: 'Deep Lateral Cortex',
    hemispheres: [
      { x: -0.52, y: 0.08, z: 0.22 },
      { x: 0.52, y: 0.08, z: 0.22 },
    ],
    radius: 0.19,
    isDeep: true,
    chemicals: ['Serotonin', 'Glutamate', 'Oxytocin'],
    baselineRole:
      'Reads your internal body state—heartbeat, breathlessness, butterflies, nausea, disgust, warmth, fatigue, and gut feelings.',
    layer: 2,
  },
  hypothalamus: {
    id: 'hypothalamus',
    name: 'Hypothalamus',
    shortName: 'Hypothalamus',
    category: 'Hormones & Drive',
    color: '#fb923c',
    rgb: [251, 146, 60],
    lobe: 'Diencephalon (Deep Core)',
    hemispheres: [{ x: 0, y: -0.22, z: 0.08 }],
    radius: 0.13,
    isDeep: true,
    chemicals: ['Oxytocin', 'Cortisol', 'Adrenaline', 'Dopamine'],
    baselineRole:
      'Master switchboard linking emotion to the body—triggers stress hormones, bonding, hunger, thirst, sleep, and body temperature.',
    layer: 2,
  },
  thalamus: {
    id: 'thalamus',
    name: 'Thalamus',
    shortName: 'Thalamus',
    category: 'Sensory Relay',
    color: '#22d3ee',
    rgb: [34, 211, 238],
    lobe: 'Diencephalon (Deep Core)',
    hemispheres: [
      { x: -0.14, y: 0.02, z: -0.04 },
      { x: 0.14, y: 0.02, z: -0.04 },
    ],
    radius: 0.15,
    isDeep: true,
    chemicals: ['Glutamate', 'GABA'],
    baselineRole:
      'Central sensory relay hub—routes sights, sounds, words, and body signals to the cortex and limbic centers simultaneously.',
    layer: 1,
  },
  motor: {
    id: 'motor',
    name: 'Primary Motor Cortex',
    shortName: 'Motor',
    category: 'Movement',
    color: '#34d399',
    rgb: [52, 211, 153],
    lobe: 'Posterior Frontal Strip',
    hemispheres: [
      { x: -0.44, y: 0.64, z: 0.12 },
      { x: 0.44, y: 0.64, z: 0.12 },
    ],
    radius: 0.25,
    isDeep: false,
    chemicals: ['Glutamate', 'Dopamine', 'Acetylcholine'],
    baselineRole:
      'Sends voluntary movement commands down the spine—powering running strides, facial expressions, gestures, and physical action.',
    layer: 3,
  },
  somatosensory: {
    id: 'somatosensory',
    name: 'Somatosensory Cortex',
    shortName: 'Sensation',
    category: 'Touch & Body Map',
    color: '#60a5fa',
    rgb: [96, 165, 250],
    lobe: 'Anterior Parietal Strip',
    hemispheres: [
      { x: -0.46, y: 0.61, z: -0.16 },
      { x: 0.46, y: 0.61, z: -0.16 },
    ],
    radius: 0.24,
    isDeep: false,
    chemicals: ['Glutamate', 'GABA', 'Endorphins'],
    baselineRole:
      'Maps touch, muscle tension, limb position, heat, cold, soreness, hugs, and physical pain across the body.',
    layer: 2,
  },
  cerebellum: {
    id: 'cerebellum',
    name: 'Cerebellum',
    shortName: 'Cerebellum',
    category: 'Balance & Rhythm',
    color: '#4ade80',
    rgb: [74, 222, 128],
    lobe: 'Posterior Base',
    hemispheres: [
      { x: -0.34, y: -0.58, z: -0.58 },
      { x: 0.34, y: -0.58, z: -0.58 },
    ],
    radius: 0.27,
    isDeep: false,
    chemicals: ['GABA', 'Glutamate', 'Norepinephrine'],
    baselineRole:
      'Smooths out coordination, posture, balance, running cadence, and fine-tunes timing for movement and emotional rhythm.',
    layer: 3,
  },
  brainstem: {
    id: 'brainstem',
    name: 'Brainstem',
    shortName: 'Brainstem',
    category: 'Vital & Arousal',
    color: '#2dd4bf',
    rgb: [45, 212, 191],
    lobe: 'Pons / Medulla / Midbrain',
    hemispheres: [{ x: 0, y: -0.68, z: -0.16 }],
    radius: 0.19,
    isDeep: true,
    chemicals: ['Norepinephrine', 'Serotonin', 'Acetylcholine'],
    baselineRole:
      'Controls automatic breathing, heart rate, alertness, startle reflexes, sleep-wake arousal, and raw survival tone.',
    layer: 1,
  },
  occipital: {
    id: 'occipital',
    name: 'Visual Cortex',
    shortName: 'Visual',
    category: 'Vision & Imagery',
    color: '#818cf8',
    rgb: [129, 140, 248],
    lobe: 'Occipital Lobe',
    hemispheres: [
      { x: -0.3, y: 0.08, z: -0.98 },
      { x: 0.3, y: 0.08, z: -0.98 },
    ],
    radius: 0.26,
    isDeep: false,
    chemicals: ['Glutamate', 'GABA', 'Acetylcholine'],
    baselineRole:
      'Processes sight, scenery, facial expressions, and vivid mental imagery when you picture a place, memory, or threat.',
    layer: 1,
  },
  temporal: {
    id: 'temporal',
    name: 'Temporal / Auditory Cortex',
    shortName: 'Temporal',
    category: 'Sound & Meaning',
    color: '#f472b6',
    rgb: [244, 114, 182],
    lobe: 'Temporal Lobe',
    hemispheres: [
      { x: -0.74, y: -0.06, z: -0.18 },
      { x: 0.74, y: -0.06, z: -0.18 },
    ],
    radius: 0.24,
    isDeep: false,
    chemicals: ['Glutamate', 'Dopamine', 'Serotonin'],
    baselineRole:
      'Decodes spoken words, voice tone, music, emotional inflection, and social cues from other people.',
    layer: 1,
  },
};

const REGION_ORDER = Object.keys(BRAIN_REGIONS);

// Anatomical & functional signal pathways for animated traveling pulses
const BRAIN_PATHWAYS = [
  ['thalamus', 'amygdala'],
  ['thalamus', 'pfc'],
  ['thalamus', 'somatosensory'],
  ['thalamus', 'occipital'],
  ['thalamus', 'temporal'],
  ['thalamus', 'insula'],
  ['amygdala', 'hypothalamus'],
  ['amygdala', 'hippocampus'],
  ['amygdala', 'pfc'],
  ['amygdala', 'acc'],
  ['amygdala', 'nacc'],
  ['amygdala', 'insula'],
  ['hippocampus', 'pfc'],
  ['hippocampus', 'temporal'],
  ['hippocampus', 'nacc'],
  ['pfc', 'acc'],
  ['pfc', 'nacc'],
  ['pfc', 'motor'],
  ['acc', 'insula'],
  ['acc', 'motor'],
  ['insula', 'hypothalamus'],
  ['insula', 'somatosensory'],
  ['hypothalamus', 'brainstem'],
  ['motor', 'cerebellum'],
  ['motor', 'somatosensory'],
  ['motor', 'brainstem'],
  ['cerebellum', 'brainstem'],
  ['somatosensory', 'insula'],
  ['temporal', 'amygdala'],
  ['occipital', 'temporal'],
  ['occipital', 'hippocampus'],
  ['nacc', 'hypothalamus'],
];

const EMOTION_META = {
  joy: { label: 'Joy & Triumph', color: '#fbbf24' },
  pride: { label: 'Pride & Mastery', color: '#38bdf8' },
  determination: { label: 'Grit & Effort', color: '#34d399' },
  love: { label: 'Love & Warmth', color: '#f472b6' },
  fear: { label: 'Fear & Alarm', color: '#ff3b6b' },
  anxiety: { label: 'Anxiety & Stress', color: '#fb7185' },
  sadness: { label: 'Sadness & Grief', color: '#818cf8' },
  anger: { label: 'Anger & Frustration', color: '#ef4444' },
  disgust: { label: 'Disgust & Aversion', color: '#a3e635' },
  nostalgia: { label: 'Nostalgia & Memory', color: '#c084fc' },
  calm: { label: 'Calm & Safety', color: '#2dd4bf' },
  surprise: { label: 'Surprise & Shock', color: '#22d3ee' },
  empathy: { label: 'Empathy & Care', color: '#fb923c' },
  desire: { label: 'Craving & Desire', color: '#f59e0b' },
  exhaustion: { label: 'Physical Fatigue', color: '#a78bfa' },
  curiosity: { label: 'Focus & Curiosity', color: '#60a5fa' },
};

const CHEMICAL_META = {
  Dopamine: { color: '#fbbf24', role: 'Motivation, reward & drive' },
  Endorphins: { color: '#34d399', role: 'Pain buffer & runner\'s high' },
  Serotonin: { color: '#38bdf8', role: 'Mood stability & satisfaction' },
  Oxytocin: { color: '#f472b6', role: 'Bonding, trust & warmth' },
  Adrenaline: { color: '#fb923c', role: 'Energy surge, pulse & readiness' },
  Cortisol: { color: '#ff3b6b', role: 'Stress alertness & metabolic load' },
  GABA: { color: '#2dd4bf', role: 'Calming brakes & quiet mind' },
  Norepinephrine: { color: '#c084fc', role: 'Sharp focus & emotional arousal' },
};

const PRESET_PROMPTS = [
  { label: 'You ran 10 kms', text: 'You ran 10 kms', tag: 'Action + Emotion' },
  { label: 'Finally got the job!', text: 'I finally got my dream job!', tag: 'Joy' },
  { label: 'Heartbroken tonight', text: 'I feel heartbroken and lonely tonight', tag: 'Sadness' },
  { label: 'Terrified before exam', text: 'I am terrified and panicking before my big exam', tag: 'Anxiety' },
  { label: 'Betrayed by a friend', text: 'My closest friend lied and betrayed me, I am furious', tag: 'Anger' },
  { label: 'Missing childhood home', text: 'I miss my childhood home and grandma so much', tag: 'Nostalgia' },
  { label: 'Deeply in love', text: 'I am deeply in love and feel completely safe with them', tag: 'Love' },
  { label: 'Meditation by ocean', text: 'I am breathing slowly, calm and peaceful by the ocean', tag: 'Calm' },
  { label: 'Gross spoiled food', text: 'Ugh I just smelled spoiled rotten food, disgusting', tag: 'Disgust' },
  { label: 'Craving late-night pizza', text: 'I am starving and craving hot cheesy pizza right now', tag: 'Desire' },
];

// Each concept maps keywords/phrases to emotions, brain regions, neurotransmitters,
// and short contextual phrases explaining *why* that region lights up.
const CONCEPTS = [
  {
    id: 'endurance_run',
    priority: 1.4,
    patterns: [
      /\b(ran|run|running|jog|jogged|jogging|sprint|sprinted|marathon|5k|10k|10\s*kms?|10\s*km|5\s*kms?|5\s*km|half\s*marathon|kms?|kilometers?|miles?|workout|gym|exercise|cardio|sweat|sweating|pushups|squats|cycl(e|ed|ing)|swim|swam|hike|hiked|climb|climbed)\b/gi,
    ],
    emotions: { determination: 0.92, pride: 0.72, exhaustion: 0.68, joy: 0.56 },
    regions: {
      motor: { v: 0.96, why: 'Fires rhythmic motor commands to keep every stride, arm swing, and push-off moving forward.' },
      cerebellum: { v: 0.91, why: 'Coordinates balance, foot-strike timing, posture, and pacing smoothly over the distance.' },
      insula: { v: 0.87, why: 'Monitors your pounding heartbeat, heavy lungs, internal heat, and deep physical fatigue.' },
      acc: { v: 0.82, why: 'Generates grit and effort control—keeping you going even when your brain screams to stop.' },
      nacc: { v: 0.84, why: 'Releases reward signals and endorphin-driven euphoria ("runner\'s high") as you conquer the distance.' },
      hypothalamus: { v: 0.79, why: 'Regulates body temperature, sweating, energy mobilization, and adrenaline output.' },
      brainstem: { v: 0.81, why: 'Drives rapid breathing rhythm, blood-pressure adjustments, and heightened alertness.' },
      somatosensory: { v: 0.78, why: 'Maps soreness, burning leg muscles, wind on skin, and ground impact sensations.' },
      pfc: { v: 0.74, why: 'Holds your goal in mind, paces your effort, and builds the pride of finishing.' },
      amygdala: { v: 0.48, why: 'Tracks physical challenge and converts stress arousal into sharp momentum.' },
    },
    chemicals: { Endorphins: 0.95, Dopamine: 0.84, Adrenaline: 0.82, Norepinephrine: 0.74, Cortisol: 0.52, Serotonin: 0.62 },
    pathwayNote: 'Physical exertion blends motor drive, internal body sensing, grit, and reward—turning fatigue into a surge of pride and runner\'s high.',
  },
  {
    id: 'joy_triumph',
    priority: 1.2,
    patterns: [
      /\b(happy|joy|joyful|excited|thrilled|ecstatic|won|win|winning|success|succeeded|got the job|promoted|celebrat|amazing|awesome|great|best day|proud|accomplish|achieved|graduat|passed|yay|yes|elated|delighted|bliss|laugh|laughing|smile|smiling|cheering)\b/gi,
    ],
    emotions: { joy: 0.95, pride: 0.78, surprise: 0.35, determination: 0.3 },
    regions: {
      nacc: { v: 0.97, why: 'Floods your reward circuitry with dopamine, creating that sparkling rush of triumph and excitement.' },
      pfc: { v: 0.82, why: 'Connects the win to your long-term identity, creating lasting pride and future optimism.' },
      amygdala: { v: 0.72, why: 'Amplifies the positive emotional peak so this moment stands out vividly as meaningful.' },
      hypothalamus: { v: 0.64, why: 'Creates warm chest-expanding energy, butterflies, and upbeat bodily arousal.' },
      hippocampus: { v: 0.66, why: 'Locks this joyful memory in firmly so you can recall it when things get tough later.' },
      acc: { v: 0.58, why: 'Links the outcome back to the effort you invested, amplifying satisfaction.' },
      insula: { v: 0.52, why: 'Translates dopamine and warmth into that light, buoyant feeling in your chest.' },
      motor: { v: 0.44, why: 'Sparks spontaneous smiles, raised arms, and celebratory body language.' },
    },
    chemicals: { Dopamine: 0.96, Serotonin: 0.86, Endorphins: 0.72, Oxytocin: 0.56, Norepinephrine: 0.54 },
    pathwayNote: 'Dopamine lights up the reward loop while the prefrontal cortex turns raw excitement into deep pride and memory.',
  },
  {
    id: 'fear_panic',
    priority: 1.25,
    patterns: [
      /\b(scared|afraid|terrified|fear|panic|panicking|anxious|anxiety|worry|worried|nervous|dread|horror|nightmare|danger|threat|creepy|spooky|dark|exam|interview|shaking|freeze|fight or flight|oh no|help|stressed|stress|overwhelmed|chest tight)\b/gi,
    ],
    emotions: { fear: 0.92, anxiety: 0.86, surprise: 0.32 },
    regions: {
      amygdala: { v: 0.98, why: 'Fires the brain\'s emotional alarm bell—scanning instantly for danger and threat priority.' },
      hypothalamus: { v: 0.9, why: 'Triggers the stress axis to release adrenaline and cortisol into your bloodstream.' },
      brainstem: { v: 0.85, why: 'Accelerates heart rate, sharpens vigilance, and readies fight-flight-freeze reflexes.' },
      insula: { v: 0.82, why: 'Heightens awareness of your racing pulse, tight throat, cold hands, and butterflies.' },
      acc: { v: 0.76, why: 'Flags uncertainty and conflicting worst-case thoughts demanding immediate resolution.' },
      hippocampus: { v: 0.68, why: 'Checks past experiences for clues about whether you are safe or in real danger.' },
      pfc: { v: 0.64, why: 'Works overtime trying to calm the alarm, evaluate odds, and hold rational control.' },
      thalamus: { v: 0.74, why: 'Fast-tracks raw sights and sounds straight to the amygdala before conscious thought catches up.' },
      occipital: { v: 0.45, why: 'Scans surroundings or runs vivid mental images of what could go wrong.' },
    },
    chemicals: { Adrenaline: 0.95, Cortisol: 0.92, Norepinephrine: 0.88, Dopamine: 0.25, GABA: 0.14 },
    pathwayNote: 'The thalamus shortcuts signals straight into the amygdala, sparking a rapid body-wide adrenaline alert before the prefrontal cortex can soothe it.',
  },
  {
    id: 'sadness_grief',
    priority: 1.25,
    patterns: [
      /\b(sad|crying|cry|tears|heartbroken|heartbreak|grief|grieving|lonely|alone|depressed|empty|hopeless|hurt|hurts|pain|loss|lost|died|gone|funeral|breakup|broke up|miss you|miss them|broken|devastated|blue|down|worthless|rejected|rejection)\b/gi,
    ],
    emotions: { sadness: 0.95, empathy: 0.42, exhaustion: 0.48 },
    regions: {
      acc: { v: 0.94, why: 'Processes emotional ache and social heartbreak using overlapping circuits to physical pain.' },
      amygdala: { v: 0.84, why: 'Intensifies the emotional weight and vulnerability of loss or loneliness.' },
      insula: { v: 0.83, why: 'Produces that heavy chest, lump in the throat, and hollow stomach sensation.' },
      hippocampus: { v: 0.79, why: 'Replays vivid memories of who or what you lost, sharpening the contrast with now.' },
      pfc: { v: 0.68, why: 'Cycles through reflective thoughts while trying to make sense of what happened.' },
      hypothalamus: { v: 0.65, why: 'Triggers tear ducts, shifts energy low, and nudges stress hormones upward.' },
      nacc: { v: 0.18, why: 'Drops below baseline—making everyday pleasures feel muted or distant.' },
      brainstem: { v: 0.52, why: 'Slows arousal and drives deep sighs and heavy exhaustion.' },
    },
    chemicals: { Cortisol: 0.78, Serotonin: 0.22, Dopamine: 0.2, Oxytocin: 0.28, Norepinephrine: 0.34, Endorphins: 0.24 },
    pathwayNote: 'Social and emotional loss lights up the anterior cingulate and insula while reward signaling drops sharply.',
  },
  {
    id: 'anger_betrayal',
    priority: 1.25,
    patterns: [
      /\b(angry|mad|furious|rage|pissed|hate|betray|betrayed|lied|lie|liar|cheated|unfair|disrespect|frustrat|annoy|irritat|enraged|yell|scream|punch|fight|enemy|jealous|revenge|stupid|idiot|infuriat)\b/gi,
    ],
    emotions: { anger: 0.96, anxiety: 0.42, disgust: 0.38 },
    regions: {
      amygdala: { v: 0.96, why: 'Ignites hot emotional reactivity in response to perceived injustice, betrayal, or threat.' },
      hypothalamus: { v: 0.88, why: 'Floods your system with adrenaline, blood pressure, and physical heat for confrontation.' },
      acc: { v: 0.82, why: 'Detects the sharp clash between fairness expectations and what actually happened.' },
      insula: { v: 0.76, why: 'Registers moral outrage, clenched jaw, flushed face, and internal boiling tension.' },
      pfc: { v: 0.66, why: 'Struggles to act as the brake pedal—holding back impulsive words or actions.' },
      motor: { v: 0.68, why: 'Primes muscles to tense up, clench fists, or pace restlessly.' },
      brainstem: { v: 0.78, why: 'Spikes sympathetic arousal, sharp breath, and tunnel-vision alertness.' },
      nacc: { v: 0.42, why: 'Signals strong approach drive—wanting to push back or restore control.' },
    },
    chemicals: { Adrenaline: 0.94, Norepinephrine: 0.9, Cortisol: 0.82, Dopamine: 0.56, Serotonin: 0.25, GABA: 0.16 },
    pathwayNote: 'High amygdala activation paired with surging adrenaline energizes the motor system while testing prefrontal impulse brakes.',
  },
  {
    id: 'love_warmth',
    priority: 1.2,
    patterns: [
      /\b(love|in love|adore|affection|romantic|crush|kiss|hug|cuddle|soulmate|partner|wife|husband|boyfriend|girlfriend|safe with|cherish|warmth|warm|tender|butterflies|blush|sweet|heart full|falling for|grateful|gratitude|thankful|blessed)\b/gi,
    ],
    emotions: { love: 0.96, joy: 0.74, calm: 0.64, empathy: 0.62 },
    regions: {
      nacc: { v: 0.92, why: 'Generates euphoric longing, delight, and deep emotional magnetism toward someone special.' },
      hypothalamus: { v: 0.9, why: 'Releases oxytocin ("the bonding hormone"), creating safety, trust, and closeness.' },
      insula: { v: 0.82, why: 'Translates connection into butterflies, soft warmth, and soothing heartbeat harmony.' },
      pfc: { v: 0.7, why: 'Weaves shared values, empathy, and long-term devotion together (while softening harsh judgment).' },
      amygdala: { v: 0.34, why: 'Quiets down threat vigilance—letting you feel emotionally safe and open.' },
      hippocampus: { v: 0.72, why: 'Treasures small details, voices, smiles, and shared memories.' },
      acc: { v: 0.64, why: 'Attunes you closely to the other person\'s feelings and comfort.' },
      temporal: { v: 0.56, why: 'Tunes in warmly to voice tone, laughter, and subtle emotional nuances.' },
    },
    chemicals: { Oxytocin: 0.97, Dopamine: 0.88, Serotonin: 0.82, Endorphins: 0.74, GABA: 0.68, Cortisol: 0.14 },
    pathwayNote: 'Oxytocin from the hypothalamus teams up with dopamine in the reward hub while dimming the amygdala\'s fear signals.',
  },
  {
    id: 'nostalgia_memory',
    priority: 1.2,
    patterns: [
      /\b(nostalgi|childhood|used to|remember|memories|memory|grandma|grandpa|old days|back then|hometown|home|school days|throwback|miss my|missing|bittersweet|years ago|flashback|reminisc|old photo|old song|growing up)\b/gi,
    ],
    emotions: { nostalgia: 0.95, sadness: 0.45, love: 0.52, joy: 0.38 },
    regions: {
      hippocampus: { v: 0.98, why: 'Reconstructs detailed scenes, scents, rooms, and moments from years past.' },
      amygdala: { v: 0.74, why: 'Colors those memories with a bittersweet blend of fondness and longing.' },
      temporal: { v: 0.68, why: 'Replays familiar voices, laughter, and melodies tied to that chapter of life.' },
      occipital: { v: 0.72, why: 'Projects vivid mental snapshots of places you remember vividly.' },
      pfc: { v: 0.71, why: 'Connects your past self to who you are today, creating meaning and continuity.' },
      nacc: { v: 0.58, why: 'Offers a gentle comforting glow of dopamine warmth from treasured moments.' },
      insula: { v: 0.64, why: 'Feels that soft ache and tender warmth behind the sternum.' },
    },
    chemicals: { Dopamine: 0.62, Serotonin: 0.68, Oxytocin: 0.76, Cortisol: 0.32, Endorphins: 0.52 },
    pathwayNote: 'The hippocampus leads a vivid time-travel loop across sensory memory, blending affectionate warmth with gentle longing.',
  },
  {
    id: 'calm_peace',
    priority: 1.15,
    patterns: [
      /\b(calm|peace|peaceful|relax|relaxed|relaxing|meditat|breathe|breathing|slow breath|serene|quiet|still|tranquil|safe|cozy|comfort|ocean|waves|rain|forest|nature|sleep|sleepy|rest|resting|unwind|zen|chill|content|okay|alright|relief|relieved)\b/gi,
    ],
    emotions: { calm: 0.96, joy: 0.42 },
    regions: {
      brainstem: { v: 0.62, why: 'Steadies slow parasympathetic breathing and lowers resting heart rate.' },
      pfc: { v: 0.78, why: 'Soothes rumination and gently sends calming "all clear" signals downward.' },
      insula: { v: 0.72, why: 'Tracks relaxed shoulders, smooth exhalations, and grounded body stillness.' },
      hypothalamus: { v: 0.54, why: 'Turns down cortisol and shifts the body into rest-and-restore mode.' },
      amygdala: { v: 0.16, why: 'Drops to quiet low-power idling—no threats need attention right now.' },
      hippocampus: { v: 0.48, why: 'Helps settle scattered thoughts into a calm sense of place.' },
      somatosensory: { v: 0.44, why: 'Notices pleasant textures—warmth, breeze, soft ground beneath you.' },
      occipital: { v: 0.42, why: 'Rests on soft imagery like slow waves, open skies, or closed eyelids.' },
    },
    chemicals: { GABA: 0.95, Serotonin: 0.86, Oxytocin: 0.64, Endorphins: 0.58, Cortisol: 0.1, Adrenaline: 0.1 },
    pathwayNote: 'Prefrontal and brainstem calming circuits elevate GABA and drop stress hormones, quieting the amygdala.',
  },
  {
    id: 'disgust_aversion',
    priority: 1.2,
    patterns: [
      /\b(disgust|disgusting|gross|nasty|yuck|ew+|ugh|rotten|spoiled|vomit|throw up|nausea|nauseous|sick|stink|smells bad|smell|mold|slimy|cringe|revolting|repuls|bitter|poison|garbage|trash)\b/gi,
    ],
    emotions: { disgust: 0.96, surprise: 0.34, anxiety: 0.25 },
    regions: {
      insula: { v: 0.98, why: 'The primary disgust engine—triggers recoil, nausea, and an instant "stay away" gut reflex.' },
      amygdala: { v: 0.72, why: 'Marks the stimulus as contaminated or aversive so you avoid it immediately.' },
      hypothalamus: { v: 0.66, why: 'Prepares stomach and autonomic reflexes to protect the body.' },
      motor: { v: 0.58, why: 'Curls the upper lip, wrinkles the nose, and pulls your body backward.' },
      somatosensory: { v: 0.54, why: 'Sharpens vivid unpleasant taste, smell, or texture sensations.' },
      acc: { v: 0.52, why: 'Reinforces fast avoidance and conflict alerts.' },
      pfc: { v: 0.46, why: 'Decides whether the threat is real or just an exaggerated reaction.' },
    },
    chemicals: { Norepinephrine: 0.68, Cortisol: 0.58, Adrenaline: 0.5, Serotonin: 0.32, Dopamine: 0.14 },
    pathwayNote: 'The insular cortex fires powerfully to protect the body, coupling visceral stomach feelings with fast recoil.',
  },
  {
    id: 'desire_craving',
    priority: 1.15,
    patterns: [
      /\b(crav|hungry|starving|food|pizza|chocolate|coffee|cake|burger|ice cream|spicy|tasty|delicious|eat|ate|thirsty|water|drink|want it|desire|obsess|need this|tempt|addict|scroll|shopping|buy|sweet tooth|mouth watering)\b/gi,
    ],
    emotions: { desire: 0.92, joy: 0.46, curiosity: 0.34 },
    regions: {
      nacc: { v: 0.94, why: 'Sparks sharp "wanting" dopamine bursts in anticipation of the reward.' },
      hypothalamus: { v: 0.89, why: 'Signals physical appetite, energy need, thirst, or craving urgency.' },
      insula: { v: 0.81, why: 'Conjures vivid anticipation—salivating, warmth, aroma, and flavor imagery.' },
      pfc: { v: 0.68, why: 'Weighs instant gratification against discipline and plans how to get it.' },
      amygdala: { v: 0.56, why: 'Tags the craving with high urgency so it grabs your full attention.' },
      hippocampus: { v: 0.6, why: 'Recalls how delicious and satisfying it tasted last time.' },
      somatosensory: { v: 0.52, why: 'Simulates taste, crunch, spice, or heat on your tongue.' },
    },
    chemicals: { Dopamine: 0.93, Endorphins: 0.6, Serotonin: 0.48, Norepinephrine: 0.62, Adrenaline: 0.4 },
    pathwayNote: 'Hypothalamic hunger meets dopamine anticipation in the nucleus accumbens, turning imagination into strong craving.',
  },
  {
    id: 'empathy_compassion',
    priority: 1.15,
    patterns: [
      /\b(sorry for|feel bad for|empath|compassion|kind|help someone|helping|care about|friend is sad|crying with|comforted|forgive|forgiveness|understand them|support|generous|volunteer|puppy|dog|cat|saved|rescue)\b/gi,
    ],
    emotions: { empathy: 0.94, love: 0.66, sadness: 0.34, calm: 0.32 },
    regions: {
      acc: { v: 0.92, why: 'Mirrors the emotional weight of someone else\'s experience as if it touched you too.' },
      insula: { v: 0.88, why: 'Lets you physically feel warmth, concern, or a sympathetic tug in your chest.' },
      pfc: { v: 0.8, why: 'Helps you take their perspective while choosing a kind, helpful response.' },
      hypothalamus: { v: 0.66, why: 'Releases oxytocin to foster bonding, care, and protective warmth.' },
      amygdala: { v: 0.54, why: 'Attunes gently to vulnerability or distress signals in another person.' },
      temporal: { v: 0.64, why: 'Reads subtle voice tone, facial expressions, and unspoken emotion.' },
      nacc: { v: 0.52, why: 'Rewards altruism and acts of kindness with a soft "helper\'s high."' },
    },
    chemicals: { Oxytocin: 0.92, Serotonin: 0.72, Dopamine: 0.58, Endorphins: 0.56, GABA: 0.52 },
    pathwayNote: 'The ACC and insula simulate another person\'s feeling while oxytocin and the PFC motivate compassionate action.',
  },
  {
    id: 'surprise_shock',
    priority: 1.15,
    patterns: [
      /\b(surprise|surprised|shock|shocked|shocking|omg|whoa|wow|unexpected|suddenly|no way|can'?t believe|plot twist|out of nowhere|jump|startl|astonish|unbelievable|mind blown)\b/gi,
    ],
    emotions: { surprise: 0.96, curiosity: 0.54, anxiety: 0.3 },
    regions: {
      thalamus: { v: 0.92, why: 'Flags an abrupt prediction error and broadcasts it rapidly across the brain.' },
      amygdala: { v: 0.88, why: 'Spikes immediately to assess whether the surprise is wonderful or dangerous.' },
      brainstem: { v: 0.82, why: 'Triggers the instant startle orienting reflex—widening eyes and pausing breath.' },
      acc: { v: 0.8, why: 'Registers the mismatch between what you expected and what just occurred.' },
      pfc: { v: 0.74, why: 'Scrambles to update your mental model and figure out what to do next.' },
      hippocampus: { v: 0.78, why: 'Stamps the unexpected event strongly into memory for future reference.' },
      occipital: { v: 0.62, why: 'Locks visual focus onto the surprising cue.' },
    },
    chemicals: { Norepinephrine: 0.94, Adrenaline: 0.78, Dopamine: 0.72, Cortisol: 0.44 },
    pathwayNote: 'An unexpected event creates a sharp norepinephrine burst, waking the thalamus, amygdala, and prefrontal cortex instantly.',
  },
  {
    id: 'focus_curiosity',
    priority: 1.05,
    patterns: [
      /\b(learn|learning|study|studying|code|coding|build|building|read|reading|think|thinking|focus|focused|wonder|curious|curiosity|solve|puzzle|idea|create|creating|write|writing|work|working|plan|planning|design|discover|science|brain|music|listen|song|movie|watch)\b/gi,
    ],
    emotions: { curiosity: 0.88, determination: 0.52, calm: 0.36 },
    regions: {
      pfc: { v: 0.93, why: 'Runs working memory, deep focus, creative synthesis, and structured problem solving.' },
      hippocampus: { v: 0.78, why: 'Links new ideas with everything you already know to form insight.' },
      acc: { v: 0.7, why: 'Keeps attention locked on task and spots subtle mistakes or patterns.' },
      temporal: { v: 0.66, why: 'Processes language, meaning, rhythm, or melody as ideas unfold.' },
      occipital: { v: 0.62, why: 'Builds mental diagrams, visual layouts, and spatial imagination.' },
      nacc: { v: 0.64, why: 'Rewards every tiny "aha!" spark with curiosity-fueling dopamine.' },
      thalamus: { v: 0.68, why: 'Filters out background distractions so useful details shine through.' },
    },
    chemicals: { Dopamine: 0.78, Norepinephrine: 0.82, Serotonin: 0.62, GABA: 0.54, Endorphins: 0.32 },
    pathwayNote: 'The prefrontal cortex coordinates attention, memory linking, and subtle dopamine rewards for every discovery.',
  },
  {
    id: 'music_art',
    priority: 1.0,
    patterns: [
      /\b(music|song|songs|guitar|piano|sing|singing|concert|melody|beat|lyrics|dance|dancing|chills|goosebumps|art|painting|sunset|stars|sky|beautiful|gorgeous)\b/gi,
    ],
    emotions: { joy: 0.62, nostalgia: 0.52, calm: 0.48, love: 0.42 },
    regions: {
      temporal: { v: 0.96, why: 'Unpacks harmonies, rhythms, lyrics, and subtle emotional tension in sound.' },
      occipital: { v: 0.78, why: 'Drinks in visual beauty, color, motion, or vivid daydream imagery.' },
      nacc: { v: 0.8, why: 'Triggers musical chills and goosebumps when a chord drop lands just right.' },
      amygdala: { v: 0.68, why: 'Gives the melody its emotional sting, awe, or euphoria.' },
      cerebellum: { v: 0.72, why: 'Tracks the beat and makes your foot tap or body sway in rhythm.' },
      hippocampus: { v: 0.7, why: 'Ties songs and scenes directly to vivid personal memories.' },
      insula: { v: 0.66, why: 'Creates that tingling wave across your arms and spine.' },
    },
    chemicals: { Dopamine: 0.84, Oxytocin: 0.64, Serotonin: 0.74, Endorphins: 0.7 },
    pathwayNote: 'Sensory beauty in the temporal and visual cortices directly couples with dopamine chills and emotional memory.',
  },
  {
    id: 'fatigue_pain',
    priority: 1.1,
    patterns: [
      /\b(tired|exhausted|drained|burnout|burnt out|sore|ache|aching|hurt my|injured|injury|headache|migraine|spicy|burned|hot|cold|freezing|shivering|exhausting|no energy|sleep deprivation|insomnia|wiped out)\b/gi,
    ],
    emotions: { exhaustion: 0.95, anxiety: 0.34 },
    regions: {
      insula: { v: 0.92, why: 'Broadcasts physical fatigue, soreness, heat, or pain loud and clear.' },
      somatosensory: { v: 0.88, why: 'Pinpoints the exact body spot experiencing ache, burn, cold, or tension.' },
      acc: { v: 0.8, why: 'Registers the unpleasant emotional sting and urge to rest or protect the body.' },
      hypothalamus: { v: 0.78, why: 'Shifts energy conservation, sleep pressure, and temperature regulation.' },
      brainstem: { v: 0.72, why: 'Slows alertness signals and pushes drowsiness toward recovery.' },
      amygdala: { v: 0.56, why: 'Heightens irritability and sensitivity when physical reserves run low.' },
      pfc: { v: 0.48, why: 'Runs slightly sluggish under low fuel—making willpower feel harder.' },
    },
    chemicals: { Cortisol: 0.68, Endorphins: 0.58, Adrenaline: 0.3, Serotonin: 0.34, Dopamine: 0.22, GABA: 0.52 },
    pathwayNote: 'Body-sensing regions (insula and somatosensory cortex) dominate to demand recovery and protect depleted energy.',
  },
];

// Fallback analysis for neutral/arbitrary statements
function hashText(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function analyzeInput(rawText) {
  const text = (rawText || '').trim();
  if (!text) return null;

  const lower = text.toLowerCase();
  const hasExclamation = /!/.test(text);
  const hasQuestion = /\?/.test(text);
  const hasEllipsis = /\.\.\.|…/.test(text);
  const capsWords = (text.match(/\b[A-Z]{2,}\b/g) || []).filter(
    (w) => !['I', 'KM', 'KMS', 'OK', 'TV', 'AM', 'PM'].includes(w)
  );
  const intensifierBoost =
    /\b(so|very|really|extremely|super|incredibly|totally|completely|deeply|absolutely|so much|huge|insanely|literally|beyond)\b/i.test(
      lower
    )
      ? 1.15
      : 1.0;
  const dampener = /\b(slightly|a little|kind of|kinda|sort of|sorta|barely|mildly|maybe|a bit)\b/i.test(lower)
    ? 0.72
    : 1.0;
  const negated = /\b(not|never|don't|dont|didn't|didnt|can't|cant|won't|wont|no longer|hardly)\b/i.test(lower);

  let energy = intensifierBoost * dampener;
  if (hasExclamation) energy *= 1.12;
  if (capsWords.length > 0) energy *= 1.12;

  // Detect distance/number amplification for running/workout prompts
  const kmMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:kms?|kilometers?|miles?)/);
  if (kmMatch) {
    const dist = parseFloat(kmMatch[1]);
    if (dist >= 20) energy *= 1.2;
    else if (dist >= 10) energy *= 1.1;
  }

  const matched = [];
  for (const concept of CONCEPTS) {
    let hits = 0;
    for (const pat of concept.patterns) {
      pat.lastIndex = 0;
      const m = lower.match(pat);
      if (m) hits += m.length;
    }
    if (hits > 0) {
      matched.push({ concept, score: concept.priority * (1 + Math.min(hits - 1, 3) * 0.18) });
    }
  }

  // Handle simple negation flipping for primary positive/negative statements
  const isNegatedHappy =
    negated && /\b(happy|joy|excited|good|great|safe|calm|love|proud|okay|fine|sleep)\b/i.test(lower);
  const isNegatedFear =
    negated && /\b(scared|afraid|worried|anxious|angry|mad|sad|stressed)\b/i.test(lower);

  if (isNegatedHappy) {
    matched.push({
      concept: CONCEPTS.find((c) => c.id === 'sadness_grief'),
      score: 1.35,
    });
  } else if (isNegatedFear) {
    matched.push({
      concept: CONCEPTS.find((c) => c.id === 'calm_peace'),
      score: 1.35,
    });
  }

  // Initialize region activations with subtle baseline human brain noise
  const activations = {};
  const reasons = {};
  const emotionScores = {};
  const chemicalScores = {
    Dopamine: 0.2,
    Endorphins: 0.15,
    Serotonin: 0.22,
    Oxytocin: 0.14,
    Adrenaline: 0.12,
    Cortisol: 0.14,
    GABA: 0.2,
    Norepinephrine: 0.18,
  };

  const seed = hashText(lower);
  REGION_ORDER.forEach((id, idx) => {
    const base = id === 'thalamus' || id === 'temporal' ? 0.24 : 0.08;
    activations[id] = Math.min(0.32, base + (((seed + idx * 37) % 10) / 100));
    reasons[id] = BRAIN_REGIONS[id].baselineRole;
  });

  // Every spoken/typed sentence passes through language/sensory intake
  activations.temporal = Math.max(activations.temporal, 0.38);
  reasons.temporal = 'Decodes the words, rhythm, and emotional tone of what you just said.';
  activations.thalamus = Math.max(activations.thalamus, 0.42);
  reasons.thalamus = 'Relays your statement into cortical and deep emotional circuits.';

  if (matched.length === 0) {
    // Graceful general-thought profile
    const curiosity = hasQuestion ? 0.84 : 0.62;
    emotionScores.curiosity = curiosity;
    emotionScores.calm = hasEllipsis ? 0.42 : 0.36;
    emotionScores.reflection = 0.48;
    activations.pfc = 0.72 * Math.min(energy, 1.15);
    reasons.pfc = `Evaluates the meaning, context, and emotional tone of "${text.slice(0, 48)}".`;
    activations.temporal = 0.68;
    reasons.temporal = 'Processes the spoken language and subtle phrasing cues.';
    activations.hippocampus = 0.56;
    reasons.hippocampus = 'Searches your memories for associations tied to this thought.';
    activations.acc = hasQuestion ? 0.64 : 0.42;
    reasons.acc = hasQuestion
      ? 'Weighs uncertainty and looks for the cleanest mental answer.'
      : 'Checks whether this thought carries any emotional conflict or urgency.';
    activations.amygdala = hasExclamation ? 0.58 : 0.36;
    reasons.amygdala = 'Subtly scans for whether this statement carries threat, surprise, or reward.';
    activations.thalamus = 0.58;
    activations.insula = 0.4;
    reasons.insula = 'Checks your quiet baseline body feeling as you consider this.';
    activations.nacc = 0.34;
    chemicalScores.Dopamine = 0.44;
    chemicalScores.Norepinephrine = 0.5;
    chemicalScores.Serotonin = 0.46;
  } else {
    matched.sort((a, b) => b.score - a.score);
    const totalWeight = matched.reduce((acc, m) => acc + m.score, 0);

    // Blend matched concepts
    matched.forEach((entry, rank) => {
      const { concept, score } = entry;
      const influence = Math.min(1, (score / totalWeight) * (matched.length === 1 ? 1 : 1.38));

      for (const [emo, val] of Object.entries(concept.emotions)) {
        emotionScores[emo] = Math.min(1, (emotionScores[emo] || 0) + val * influence);
      }

      for (const [chem, val] of Object.entries(concept.chemicals)) {
        chemicalScores[chem] = Math.min(
          1,
          Math.max(chemicalScores[chem] || 0, val * influence * Math.min(1.12, energy))
        );
      }

      for (const [rid, spec] of Object.entries(concept.regions)) {
        const targetVal = Math.min(1, spec.v * (rank === 0 ? 1 : 0.88) * Math.min(1.12, energy));
        if (targetVal > activations[rid]) {
          activations[rid] = targetVal;
          reasons[rid] = spec.why;
        } else if (spec.v > 0.5 && rank === 0) {
          reasons[rid] = spec.why;
        }
      }
    });

    // If user is asking a question, nudge PFC & ACC slightly
    if (hasQuestion) {
      activations.pfc = Math.min(1, activations.pfc + 0.1);
      activations.acc = Math.min(1, activations.acc + 0.08);
      emotionScores.curiosity = Math.min(1, (emotionScores.curiosity || 0) + 0.32);
    }
    if (hasEllipsis) {
      activations.hippocampus = Math.min(1, activations.hippocampus + 0.08);
      emotionScores.nostalgia = Math.min(1, (emotionScores.nostalgia || 0) + 0.16);
    }
  }

  // Clamp all region values 0..1
  for (const id of REGION_ORDER) {
    activations[id] = Math.max(0.05, Math.min(1, activations[id]));
  }

  // Sort emotions
  const emotions = Object.entries(emotionScores)
    .filter(([k]) => EMOTION_META[k])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([key, value]) => ({
      key,
      label: EMOTION_META[key].label,
      color: EMOTION_META[key].color,
      value: Math.round(value * 100),
    }));

  if (emotions.length === 0) {
    emotions.push({ key: 'curiosity', label: 'Focus & Curiosity', color: '#60a5fa', value: 58 });
  }

  const dominantEmotion = emotions[0];

  // Top regions sorted by activation
  const topRegions = REGION_ORDER.map((id) => ({
    id,
    name: BRAIN_REGIONS[id].name,
    shortName: BRAIN_REGIONS[id].shortName,
    color: BRAIN_REGIONS[id].color,
    category: BRAIN_REGIONS[id].category,
    layer: BRAIN_REGIONS[id].layer,
    value: activations[id],
    percent: Math.round(activations[id] * 100),
    why: reasons[id],
  })).sort((a, b) => b.value - a.value);

  // Build ordered signal pathway timeline (layers 1 -> 4)
  const pathwaySteps = [1, 2, 3, 4]
    .map((layer) => {
      const candidates = topRegions.filter((r) => r.layer === layer && r.value >= 0.36);
      if (candidates.length === 0) return null;
      const lead = candidates[0];
      const stageNames = {
        1: 'Intake & Relay',
        2: 'Limbic & Body Reaction',
        3: 'Action, Effort & Reward',
        4: 'Conscious Meaning & Control',
      };
      return {
        layer,
        stage: stageNames[layer],
        regionId: lead.id,
        regionName: lead.name,
        color: lead.color,
        why: lead.why,
        percent: lead.percent,
      };
    })
    .filter(Boolean);

  // Neurochemical list sorted by level
  const chemicals = Object.entries(chemicalScores)
    .map(([name, val]) => ({
      name,
      percent: Math.round(Math.max(0.05, Math.min(1, val)) * 100),
      color: CHEMICAL_META[name].color,
      role: CHEMICAL_META[name].role,
    }))
    .sort((a, b) => b.percent - a.percent);

  const summary =
    matched.length > 0
      ? matched[0].concept.pathwayNote
      : 'Your brain routes the phrase through language and memory circuits, checking lightly for emotional meaning.';

  return {
    text,
    timestamp: Date.now(),
    dominantEmotion,
    emotions,
    activations,
    reasons,
    topRegions,
    pathwaySteps,
    chemicals,
    summary,
    matchedLabels: matched.slice(0, 3).map((m) => m.concept.id.replace(/_/g, ' ')),
  };
}

return {
  BRAIN_REGIONS,
  REGION_ORDER,
  BRAIN_PATHWAYS,
  EMOTION_META,
  CHEMICAL_META,
  PRESET_PROMPTS,
  analyzeInput,
};
})();
