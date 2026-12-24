// Generated verbatim from digital-human-brain-affect/lexicon_data.json
window.AffectLexicon = {
  "schema_version": "1.0.0",
  "meta": {
    "name": "Digital Human Brain Affective Lexicon & Ontology",
    "families_count": 30,
    "axes": {
      "valence": [-1.0, 1.0],
      "arousal": [0.0, 1.0],
      "dominance": [0.0, 1.0]
    },
    "neurochemicals": [
      "dopamine",
      "serotonin",
      "oxytocin",
      "endorphins",
      "norepinephrine",
      "cortisol"
    ],
    "needs": [
      "physiological",
      "safety",
      "belonging",
      "esteem",
      "autonomy",
      "competence",
      "fairness",
      "meaning"
    ]
  },
  "families": {
    "joy_fulfillment": {
      "label": "Joy, Pleasure, Happiness & Fulfillment",
      "vad": [0.82, 0.58, 0.72],
      "decay_rate": 0.08,
      "ekman": "joy",
      "panksepp": "PLAY",
      "neuro": {"dopamine": 0.7, "serotonin": 0.65, "endorphins": 0.75, "oxytocin": 0.3, "norepinephrine": 0.15, "cortisol": -0.5},
      "need_deltas": {"esteem": 0.25, "competence": 0.2, "meaning": 0.2},
      "action_tendency": "approach",
      "somatic": ["warm chest", "relaxed shoulders", "Duchenne smile", "light energy"],
      "tokens": ["happy", "joy", "joyful", "delight", "delighted", "cheerful", "glad", "pleased", "bliss", "blissful", "ecstatic", "euphoric", "elated", "thrilled", "excited", "stoked", "pumped", "exuberant", "radiant", "sunny", "content", "satisfied", "fulfilled", "serene", "peaceful", "calm", "tranquil", "relief", "relieved", "phew", "grateful", "thankful", "blessed", "appreciative", "proud", "triumphant", "victorious", "fiero", "yay", "woohoo", "hurrah", "bravo", "optimistic", "hopeful", "sukoon", "santosh", "khushi", "hygge", "lagom", "kefi", "utepils", "feierabend", "mudita", "firgun", "arigato", "arbejdsglaede", "dolce far niente", "jomo", "eased", "unburdened", "accomplished", "earned", "mastered", "nailed", "conquered"]
    },
    "love_bonding": {
      "label": "Love, Attachment, Affiliation & Social Bonding",
      "vad": [0.85, 0.45, 0.58],
      "decay_rate": 0.025,
      "ekman": "joy",
      "panksepp": "CARE",
      "neuro": {"oxytocin": 0.9, "endorphins": 0.6, "dopamine": 0.55, "serotonin": 0.45, "norepinephrine": 0.1, "cortisol": -0.6},
      "need_deltas": {"belonging": 0.45, "safety": 0.3},
      "action_tendency": "approach",
      "somatic": ["warmth in torso", "softened voice", "lingering gaze", "relaxed heart rate"],
      "tokens": ["love", "adore", "cherish", "treasure", "affection", "affectionate", "fond", "dear", "sweet", "tender", "gentle", "caring", "warm", "trust", "safe", "secure", "reliable", "dependable", "loyal", "devoted", "dedicated", "intimate", "close", "belong", "belonging", "brotherhood", "sisterhood", "kin", "fellowship", "family", "compassion", "compassionate", "empathy", "empathetic", "sympathy", "kind", "mercy", "merciful", "respect", "admire", "admiration", "revere", "honor", "passion", "desire", "infatuated", "smitten", "amae", "jeong", "cafune", "ubuntu", "sawubona", "metta", "thuong", "bhalobasha", "carino", "sobremesa", "zweisamkeit", "gezelligheid", "retrouvailles", "forelsket", "kilig", "koi no yokan", "compersion", "aww", "hug", "embrace", "comfort", "soothe", "nurture", "protect", "forgive", "reunite"]
    },
    "sadness_grief": {
      "label": "Sadness, Grief, Loss & Depression",
      "vad": [-0.78, 0.28, 0.22],
      "decay_rate": 0.02,
      "ekman": "sadness",
      "panksepp": "PANIC_GRIEF",
      "neuro": {"serotonin": -0.55, "dopamine": -0.45, "oxytocin": -0.4, "endorphins": -0.35, "cortisol": 0.5, "norepinephrine": 0.1},
      "need_deltas": {"belonging": -0.4, "safety": -0.15, "meaning": -0.25},
      "action_tendency": "avoid",
      "somatic": ["heavy chest", "lump in throat", "tears", "slumped posture", "slow speech"],
      "tokens": ["sad", "sadness", "sorrow", "sorrowful", "grief", "grieving", "heartbreak", "heartbroken", "bereft", "mourning", "despair", "hopeless", "anguish", "misery", "miserable", "devastated", "shattered", "crushed", "lonely", "loneliness", "isolated", "alone", "abandoned", "deserted", "forgotten", "invisible", "estranged", "empty", "hollow", "numb", "apathy", "apathetic", "melancholy", "wistful", "blue", "down", "disappointed", "let down", "deflated", "discouraged", "dejected", "resigned", "homesick", "nostalgia", "nostalgic", "miss", "missing", "gone", "loss", "lost", "weep", "sob", "cry", "alas", "sigh", "saudade", "hiraeth", "toska", "huzun", "han", "gham", "deltang", "delshkaste", "ghorbat", "zal", "tesknota", "razbliuto", "weltschmerz", "lebensmude", "spleen", "viraha", "tampo", "obhiman", "broken", "tragic", "inconsolable", "unloved", "doomed", "bleak", "futile", "pointless"]
    },
    "fear_anxiety": {
      "label": "Fear, Anxiety, Threat & Vulnerability",
      "vad": [-0.76, 0.8, 0.18],
      "decay_rate": 0.06,
      "ekman": "fear",
      "panksepp": "FEAR",
      "neuro": {"norepinephrine": 0.85, "cortisol": 0.8, "dopamine": -0.2, "serotonin": -0.35, "oxytocin": -0.25, "endorphins": -0.15},
      "need_deltas": {"safety": -0.5, "autonomy": -0.2},
      "action_tendency": "avoid",
      "somatic": ["tight chest", "racing heart", "shallow breath", "cold hands", "tunnel vision", "tremor"],
      "tokens": ["fear", "afraid", "scared", "frightened", "terrified", "terror", "panic", "panicked", "horror", "horrified", "petrified", "paralyzed", "anxious", "anxiety", "worried", "worry", "nervous", "apprehensive", "uneasy", "wary", "cautious", "dread", "ominous", "looming", "threatened", "cornered", "trapped", "helpless", "vulnerable", "exposed", "fragile", "weak", "powerless", "insecure", "paranoid", "hypervigilant", "alarm", "alarmed", "spooked", "antsy", "overwhelmed", "spiraling", "foreboding", "catastrophic", "nightmare", "danger", "risk", "phobia", "fright", "flinch", "cower", "eek", "torschlusspanik", "scanxiety", "sunday scaries", "uncertain", "defenseless", "on edge", "pit in stomach"]
    },
    "anger_hostility": {
      "label": "Anger, Hostility, Frustration & Aggression",
      "vad": [-0.74, 0.84, 0.72],
      "decay_rate": 0.05,
      "ekman": "anger",
      "panksepp": "RAGE",
      "neuro": {"norepinephrine": 0.9, "cortisol": 0.65, "dopamine": 0.2, "serotonin": -0.45, "oxytocin": -0.5, "endorphins": 0.05},
      "need_deltas": {"fairness": -0.4, "autonomy": -0.3, "esteem": -0.25},
      "action_tendency": "attack",
      "somatic": ["heat in face", "clenched jaw", "tight fists", "furrowed brow", "elevated blood pressure"],
      "tokens": ["angry", "anger", "mad", "furious", "fury", "rage", "wrath", "livid", "enraged", "outraged", "outrage", "indignant", "frustrated", "frustration", "annoyed", "irritated", "irked", "vexed", "exasperated", "agitated", "grumpy", "irritable", "resentful", "resentment", "bitter", "bitterness", "grudge", "hostile", "hostility", "hate", "hatred", "loathe", "loathing", "detest", "despise", "venom", "malice", "vengeful", "vindictive", "spite", "spiteful", "revenge", "payback", "contempt", "scorn", "disdain", "sneer", "defiant", "belligerent", "combative", "betrayed", "unfair", "unacceptable", "ridiculous", "fed up", "sick of", "seething", "fuming", "argh", "grr", "salty", "pressed", "heated", "crash out", "shout", "yell", "scream", "slam", "punish", "retaliate", "sabotage"]
    },
    "disgust_rejection": {
      "label": "Disgust, Aversion, Contamination & Rejection",
      "vad": [-0.72, 0.58, 0.54],
      "decay_rate": 0.07,
      "ekman": "disgust",
      "panksepp": null,
      "neuro": {"serotonin": -0.2, "norepinephrine": 0.4, "cortisol": 0.35, "dopamine": -0.4, "oxytocin": -0.45, "endorphins": -0.15},
      "need_deltas": {"safety": -0.2, "fairness": -0.25},
      "action_tendency": "avoid",
      "somatic": ["wrinkled nose", "raised upper lip", "nausea", "recoil", "shudder"],
      "tokens": ["disgust", "disgusted", "disgusting", "gross", "yuck", "ew", "blech", "revolting", "revulsion", "repulsed", "repulsive", "repugnant", "abhorrent", "nauseated", "sickening", "vile", "filthy", "foul", "rancid", "putrid", "slimy", "grotesque", "distaste", "aversion", "cringe", "squeamish", "ick", "creepy", "heinous", "depraved", "corrupt", "degenerate", "tainted", "desecrated", "alienated", "off-putting", "tacky", "nope", "shun", "reject", "expel", "boycott", "recoil"]
    },
    "surprise_curiosity": {
      "label": "Surprise, Shock, Curiosity & Epistemic States",
      "vad": [0.25, 0.72, 0.48],
      "decay_rate": 0.14,
      "ekman": "surprise",
      "panksepp": "SEEKING",
      "neuro": {"dopamine": 0.8, "norepinephrine": 0.65, "serotonin": 0.1, "cortisol": 0.1, "oxytocin": 0.0, "endorphins": 0.15},
      "need_deltas": {"competence": 0.15, "meaning": 0.15},
      "action_tendency": "explore",
      "somatic": ["raised eyebrows", "widened eyes", "forward lean", "sudden inhale"],
      "tokens": ["surprise", "surprised", "shock", "shocked", "startled", "astonished", "amazed", "astounded", "speechless", "blown away", "unreal", "disbelief", "whoa", "wow", "awe", "wonder", "sublime", "curious", "curiosity", "intrigued", "intrigue", "fascinated", "captivated", "absorbed", "flow", "engrossed", "entranced", "hmm", "huh", "confused", "puzzled", "baffled", "perplexed", "bewildered", "mystified", "unclear", "doubt", "skeptical", "dubious", "suspicious", "sus", "aha", "eureka", "clarity", "epiphany", "insight", "breakthrough", "realization", "revelation", "shook", "gagged", "plot twist", "unexpected", "sudden", "question", "investigate", "explore"]
    },
    "self_conscious_moral": {
      "label": "Self-Conscious, Moral & Evaluative Emotions",
      "vad": [-0.55, 0.56, 0.28],
      "decay_rate": 0.035,
      "ekman": null,
      "panksepp": "PANIC_GRIEF",
      "neuro": {"cortisol": 0.7, "serotonin": -0.5, "oxytocin": -0.25, "dopamine": -0.35, "norepinephrine": 0.45, "endorphins": -0.2},
      "need_deltas": {"esteem": -0.45, "belonging": -0.25},
      "action_tendency": "repair",
      "somatic": ["blushing", "heat in neck", "averted gaze", "collapsed shoulders"],
      "tokens": ["shame", "ashamed", "humiliated", "humiliation", "mortified", "disgraced", "degraded", "defective", "worthless", "guilt", "guilty", "remorse", "remorseful", "contrite", "repentant", "culpable", "regret", "regretful", "embarrassed", "embarrassment", "awkward", "flustered", "sheepish", "self-conscious", "shy", "bashful", "timid", "sorry", "apologize", "my fault", "blunder", "ruined", "self-loathing", "failure", "burden", "humble", "humility", "modest", "dignity", "integrity", "arrogant", "smug", "conceited", "vain", "boastful", "hiya", "lajja", "sankoch", "xiukui", "malu", "fumbled", "oops", "elevation", "virtuous", "noble", "apology", "confess", "amends"]
    },
    "social_status_power": {
      "label": "Social Comparison, Status & Power Emotions",
      "vad": [-0.15, 0.6, 0.62],
      "decay_rate": 0.04,
      "ekman": "contempt",
      "panksepp": "RAGE",
      "neuro": {"dopamine": 0.4, "norepinephrine": 0.5, "cortisol": 0.4, "serotonin": 0.2, "oxytocin": -0.35, "endorphins": 0.0},
      "need_deltas": {"esteem": -0.2, "fairness": -0.2},
      "action_tendency": "signal",
      "somatic": ["vigilant tracking", "tight smirk", "expanded or shrunk posture"],
      "tokens": ["envy", "envious", "jealous", "jealousy", "possessive", "territorial", "covetous", "begrudging", "schadenfreude", "gloating", "served them right", "competitive", "rival", "rivalry", "inferior", "outclassed", "overshadowed", "superior", "condescending", "patronizing", "elitist", "snobby", "dominant", "commanding", "authoritative", "assertive", "submissive", "deferential", "meek", "obedient", "entitled", "spoiled", "privileged", "mianzi", "aura", "ratioed", "glazing", "flex", "brag", "boast", "status", "hierarchy"]
    },
    "ambivalent_mixed": {
      "label": "Ambivalent, Mixed & Paradoxical Emotions",
      "vad": [0.05, 0.5, 0.42],
      "decay_rate": 0.04,
      "ekman": null,
      "panksepp": null,
      "neuro": {"dopamine": 0.3, "serotonin": 0.0, "oxytocin": 0.25, "endorphins": 0.2, "norepinephrine": 0.45, "cortisol": 0.35},
      "need_deltas": {},
      "action_tendency": "cope",
      "somatic": ["lump in throat with smile", "goosebumps", "oscillating breath"],
      "tokens": ["bittersweet", "ambivalent", "torn", "conflicted", "love-hate", "complicated", "poignant", "pathos", "cathartic", "catharsis", "frisson", "goosebumps", "chills", "cute aggression", "gigil", "guilty pleasure", "morbid curiosity", "survivor guilt", "mono no aware", "enouement", "mauerbauertraurigkeit", "messy", "mixed feelings"]
    },
    "somatic_drive": {
      "label": "Somatic, Homeostatic, Drive & Energy States",
      "vad": [-0.25, 0.45, 0.38],
      "decay_rate": 0.09,
      "ekman": null,
      "panksepp": "SEEKING",
      "neuro": {"dopamine": 0.35, "cortisol": 0.4, "norepinephrine": 0.3, "serotonin": -0.1, "oxytocin": 0.0, "endorphins": -0.2},
      "need_deltas": {"physiological": -0.4},
      "action_tendency": "cope",
      "somatic": ["fatigue", "hunger", "muscle tension", "pain", "dizziness"],
      "tokens": ["hungry", "starving", "famished", "craving", "thirsty", "parched", "hangry", "full", "satiety", "cozy", "tired", "exhausted", "drained", "depleted", "burnout", "burned out", "fried", "sluggish", "drowsy", "sleepy", "restless", "wired", "jittery", "energetic", "vibrant", "vital", "refreshed", "pain", "ache", "agony", "hurt", "sore", "sting", "burn", "dizzy", "vertigo", "suffocating", "claustrophobic", "dissociated", "foggy", "abbiocco", "kummerspeck", "ouch", "ow"]
    },
    "agency_volition": {
      "label": "Agency, Control, Motivation & Volition States",
      "vad": [0.45, 0.58, 0.78],
      "decay_rate": 0.045,
      "ekman": null,
      "panksepp": "SEEKING",
      "neuro": {"dopamine": 0.75, "norepinephrine": 0.5, "serotonin": 0.4, "cortisol": -0.2, "oxytocin": 0.0, "endorphins": 0.25},
      "need_deltas": {"autonomy": 0.35, "competence": 0.3},
      "action_tendency": "explore",
      "somatic": ["upright posture", "firm jaw", "steady focus", "forward momentum"],
      "tokens": ["determined", "resolve", "resolute", "grit", "gritty", "relentless", "committed", "focused", "locked in", "ambitious", "driven", "eager", "zealous", "inspired", "empowered", "courage", "courageous", "brave", "bold", "daring", "heroic", "audacious", "confident", "assured", "poised", "capable", "impatient", "urgent", "rushed", "patient", "equanimity", "tempted", "compulsion", "bored", "boredom", "dull", "monotonous", "ennui", "meh", "blah", "accept", "acceptance", "surrender", "letting go", "stubborn", "obstinate", "sisu", "kuyashii", "gaman", "upekkha", "desenrascanco"]
    },
    "existential_aesthetic": {
      "label": "Existential, Spiritual, Temporal & Aesthetic Emotions",
      "vad": [0.48, 0.4, 0.5],
      "decay_rate": 0.02,
      "ekman": null,
      "panksepp": null,
      "neuro": {"serotonin": 0.5, "oxytocin": 0.4, "endorphins": 0.45, "dopamine": 0.4, "cortisol": -0.35, "norepinephrine": 0.15},
      "need_deltas": {"meaning": 0.45},
      "action_tendency": "explore",
      "somatic": ["stillness", "slow exhale", "watery eyes", "expanded awareness"],
      "tokens": ["transcendent", "infinite", "cosmic", "divine", "nirvana", "grace", "existential", "angst", "meaningless", "mortality", "abyss", "void", "oblivion", "purpose", "calling", "destiny", "legacy", "gorgeous", "exquisite", "breathtaking", "ethereal", "luminous", "poetic", "beauty", "solitude", "sanctuary", "fleeting", "impermanent", "ikigai", "yugen", "wabi-sabi", "meraki", "duende", "tarab", "sonder", "vellichor", "chrysalism", "onism", "exulansis", "sehnsucht", "fernweh", "waldeinsamkeit", "mangata", "gokotta", "komorebi", "resonanz", "natsukashii", "memento mori"]
    },
    "humor_play": {
      "label": "Humor, Wit, Play, Mischief & Irony",
      "vad": [0.7, 0.66, 0.72],
      "decay_rate": 0.1,
      "ekman": "joy",
      "panksepp": "PLAY",
      "neuro": {"endorphins": 0.85, "dopamine": 0.65, "serotonin": 0.4, "oxytocin": 0.5, "cortisol": -0.55, "norepinephrine": 0.2},
      "need_deltas": {"belonging": 0.25, "autonomy": 0.15},
      "action_tendency": "signal",
      "somatic": ["rhythmic laughter", "eye crinkle", "grin", "loose shoulders"],
      "tokens": ["funny", "hilarious", "hysterical", "uproarious", "absurd", "witty", "playful", "whimsical", "mischievous", "cheeky", "teasing", "sarcastic", "ironic", "deadpan", "wry", "sardonic", "droll", "prank", "joke", "laugh", "giggle", "chuckle", "snicker", "smirk", "haha", "lmao", "lol", "sanuk", "sajiao", "davka", "delulu", "feral", "unhinged", "mock", "jeer", "taunt", "ridicule"]
    },
    "trust_betrayal_moral": {
      "label": "Trust, Betrayal, Loyalty & Moral Foundations",
      "vad": [0.1, 0.58, 0.52],
      "decay_rate": 0.025,
      "ekman": null,
      "panksepp": "CARE",
      "neuro": {"oxytocin": 0.4, "cortisol": 0.35, "norepinephrine": 0.35, "serotonin": 0.2, "dopamine": 0.1, "endorphins": 0.0},
      "need_deltas": {"fairness": 0.3, "belonging": 0.2},
      "action_tendency": "repair",
      "somatic": ["chest openness or betrayal drop", "sharp vigilance"],
      "tokens": ["traitor", "backstabbed", "sellout", "disloyal", "two-faced", "hypocrite", "hypocritical", "rigged", "cheated", "stolen", "freeloader", "justice", "equity", "fair", "honest", "transparent", "allegiance", "faithful", "steadfast", "tyranny", "oppressed", "liberated", "sovereign", "pure", "wholesome", "corrupted", "profaned", "filotimo", "omoiyari", "utang na loob", "pakikisama", "kreng jai", "ghairat", "taarof", "wa"]
    },
    "digital_modern": {
      "label": "Digital-Age & Modern Human Emotions",
      "vad": [-0.38, 0.58, 0.32],
      "decay_rate": 0.06,
      "ekman": null,
      "panksepp": "PANIC_GRIEF",
      "neuro": {"dopamine": 0.45, "cortisol": 0.55, "norepinephrine": 0.45, "serotonin": -0.25, "oxytocin": -0.2, "endorphins": -0.1},
      "need_deltas": {"belonging": -0.25, "esteem": -0.2},
      "action_tendency": "cope",
      "somatic": ["eye fatigue", "thumb restlessness", "dopamine-checking loop"],
      "tokens": ["fomo", "doomscroll", "doomscrolling", "ghosted", "left on read", "breadcrumbed", "impostor", "imposter", "analysis paralysis", "decision fatigue", "zoom fatigue", "technostress", "parasocial", "stan", "viral", "clout", "main character", "brainrot", "terminally online", "touch grass", "npc", "soft-launch", "situationship", "orbiting", "hoovering"]
    },
    "relational_lifestage": {
      "label": "Relational, Romantic, Family & Life-Stage Emotions",
      "vad": [0.1, 0.48, 0.38],
      "decay_rate": 0.025,
      "ekman": null,
      "panksepp": "CARE",
      "neuro": {"oxytocin": 0.65, "dopamine": 0.45, "cortisol": 0.35, "serotonin": 0.0, "endorphins": 0.25, "norepinephrine": 0.3},
      "need_deltas": {"belonging": 0.2, "meaning": 0.2},
      "action_tendency": "approach",
      "somatic": ["heart flutter", "protective tension", "aching tenderness"],
      "tokens": ["limerence", "pining", "unrequited", "friendzone", "vulnerability hangover", "overshared", "afterglow", "caregiver burnout", "empty nest", "midlife crisis", "quarter-life", "cycle-breaker", "post-breakup", "down bad", "xinteng", "dard-e-del", "naches", "shawq", "kaadhal", "irakkam"]
    },
    "sensory_environmental": {
      "label": "Sensory, Environmental, Spatial & Uncanny Emotions",
      "vad": [-0.15, 0.52, 0.36],
      "decay_rate": 0.08,
      "ekman": null,
      "panksepp": "FEAR",
      "neuro": {"norepinephrine": 0.5, "cortisol": 0.3, "dopamine": 0.3, "endorphins": 0.2, "serotonin": 0.1, "oxytocin": 0.0},
      "need_deltas": {"safety": -0.15},
      "action_tendency": "avoid",
      "somatic": ["skin prickle", "scalp tingle", "breathing shift", "sensory flinch"],
      "tokens": ["uncanny", "eerie", "liminal", "dreamcore", "agoraphobia", "thalassophobia", "megalophobia", "misophonia", "petrichor", "asmr", "tingles", "seasonal", "hibernating", "spring fever", "kenopsia", "ambedo", "rubatosis", "overstimulated", "urban"]
    },
    "clinical_dysregulated": {
      "label": "Clinical, Trauma, Neurodivergent & Dysregulated States",
      "vad": [-0.72, 0.62, 0.14],
      "decay_rate": 0.015,
      "ekman": null,
      "panksepp": "PANIC_GRIEF",
      "neuro": {"cortisol": 0.85, "norepinephrine": 0.6, "serotonin": -0.65, "dopamine": -0.5, "oxytocin": -0.45, "endorphins": -0.4},
      "need_deltas": {"safety": -0.5, "autonomy": -0.3, "belonging": -0.3},
      "action_tendency": "freeze",
      "somatic": ["blank stare", "sensory overload", "dissociation", "psychomotor shift"],
      "tokens": ["alexithymia", "rsd", "rejection sensitive", "flashback", "meltdown", "shutdown", "autistic burnout", "mania", "manic", "hypomania", "dysphoria", "moral injury", "rumination", "anhedonia", "avolition", "blunted", "derealization", "depersonalization", "trigger", "triggered", "trauma", "ptsd", "panicking", "spiral", "altschmerz", "jouska", "nadryv", "tsuris", "yumen", "paro", "monachopsis"]
    },
    "group_collective": {
      "label": "Group, Crowd, Political & Collective Emotions",
      "vad": [-0.15, 0.78, 0.68],
      "decay_rate": 0.05,
      "ekman": null,
      "panksepp": "RAGE",
      "neuro": {"norepinephrine": 0.65, "dopamine": 0.5, "oxytocin": 0.5, "cortisol": 0.45, "serotonin": 0.1, "endorphins": 0.35},
      "need_deltas": {"belonging": 0.3, "fairness": -0.2},
      "action_tendency": "signal",
      "somatic": ["synchronized chant", "crowd rush", "heightened adrenaline"],
      "tokens": ["effervescence", "stadium", "festival", "stampede", "mass panic", "hoard", "mob", "witch-hunt", "dogpile", "scapegoat", "tribal", "polarization", "echo chamber", "bystander", "vigil", "uprising", "revolution", "protest", "strike", "solidarity", "march", "liberate"]
    },
    "altered_states": {
      "label": "Altered-State, Sleep, Dream & Consciousness Emotions",
      "vad": [0.25, 0.55, 0.38],
      "decay_rate": 0.07,
      "ekman": null,
      "panksepp": null,
      "neuro": {"endorphins": 0.5, "dopamine": 0.45, "serotonin": 0.4, "norepinephrine": 0.35, "cortisol": 0.1, "oxytocin": 0.25},
      "need_deltas": {"meaning": 0.2},
      "action_tendency": "explore",
      "somatic": ["weightlessness", "motor lock", "hypnic jerk", "time distortion"],
      "tokens": ["sleep paralysis", "lucid", "hypnagogic", "deja vu", "jamais vu", "presque vu", "runner's high", "trance", "jhana", "piti", "sukha", "ego dissolution", "bad trip", "grief dream", "delirious", "near-death", "loopy", "floating", "timeless"]
    },
    "work_career_economic": {
      "label": "Work, Career, Economic & Organizational Emotions",
      "vad": [-0.35, 0.58, 0.36],
      "decay_rate": 0.035,
      "ekman": null,
      "panksepp": null,
      "neuro": {"cortisol": 0.65, "norepinephrine": 0.5, "dopamine": 0.25, "serotonin": -0.25, "oxytocin": -0.1, "endorphins": -0.1},
      "need_deltas": {"autonomy": -0.25, "safety": -0.2, "competence": -0.15},
      "action_tendency": "control",
      "somatic": ["inbox dread", "shoulder tension", "fatigue"],
      "tokens": ["quiet quitting", "golden handcuffs", "layoff", "fired", "micromanaged", "bureaucratic", "kafkaesque", "hustle", "runway", "money dysmorphia", "broke", "wage theft", "exploited", "retirement", "underpaid", "overworked", "deadline", "promotion"]
    },
    "health_aging_mortality": {
      "label": "Health, Illness, Pain, Aging & Mortality Emotions",
      "vad": [-0.55, 0.52, 0.22],
      "decay_rate": 0.02,
      "ekman": "sadness",
      "panksepp": "PANIC_GRIEF",
      "neuro": {"cortisol": 0.75, "serotonin": -0.45, "dopamine": -0.35, "endorphins": -0.3, "norepinephrine": 0.45, "oxytocin": 0.1},
      "need_deltas": {"physiological": -0.45, "safety": -0.4},
      "action_tendency": "cope",
      "somatic": ["guarded body", "tremor", "hospital stillness", "fatigue"],
      "tokens": ["diagnosis", "biopsy", "chronic pain", "medical gaslighting", "body dysmorphia", "hypochondria", "frailty", "aging", "gerotranscendence", "anticipatory grief", "terminal", "hospice", "mortal", "dying", "illness", "flare"]
    },
    "developmental_family": {
      "label": "Developmental, Childhood, Parenting & Family-System Emotions",
      "vad": [0.05, 0.55, 0.42],
      "decay_rate": 0.03,
      "ekman": null,
      "panksepp": "CARE",
      "neuro": {"oxytocin": 0.7, "norepinephrine": 0.45, "cortisol": 0.35, "dopamine": 0.35, "serotonin": 0.1, "endorphins": 0.3},
      "need_deltas": {"belonging": 0.25, "safety": 0.2},
      "action_tendency": "approach",
      "somatic": ["protective tension", "tears of pride", "warmth"],
      "tokens": ["separation anxiety", "stranger danger", "terrible twos", "bullying", "teenage angst", "parentification", "mama bear", "papa bear", "parental guilt", "scapegoat child", "golden child", "grandparent", "childhood", "sibling"]
    },
    "justice_civic_historical": {
      "label": "Justice, Legal, Civic & Historical Emotions",
      "vad": [-0.3, 0.66, 0.52],
      "decay_rate": 0.025,
      "ekman": "anger",
      "panksepp": "RAGE",
      "neuro": {"norepinephrine": 0.65, "cortisol": 0.55, "serotonin": -0.1, "dopamine": 0.25, "oxytocin": 0.2, "endorphins": 0.1},
      "need_deltas": {"fairness": -0.45, "meaning": 0.2},
      "action_tendency": "attack",
      "somatic": ["firm jaw", "heightened voice", "steadfast stance"],
      "tokens": ["epistemic injustice", "institutional betrayal", "whistleblower", "exonerated", "vindicated", "complicity", "bystander guilt", "intergenerational trauma", "restorative", "amnesty", "jingoism", "civic pride", "moral courage", "civil disobedience", "injustice"]
    },
    "performance_mastery": {
      "label": "Learning, Performance, Craft & Competitive Psychology",
      "vad": [0.35, 0.66, 0.66],
      "decay_rate": 0.06,
      "ekman": null,
      "panksepp": "SEEKING",
      "neuro": {"dopamine": 0.75, "norepinephrine": 0.65, "serotonin": 0.3, "endorphins": 0.3, "cortisol": 0.25, "oxytocin": 0.0},
      "need_deltas": {"competence": 0.4, "esteem": 0.25},
      "action_tendency": "explore",
      "somatic": ["focused gaze", "adrenaline dump", "steady hands"],
      "tokens": ["shoshin", "beginner's mind", "choking", "yips", "clutch", "adrenaline dump", "blank page", "creative block", "post-project depression", "sore loser", "gracious defeat", "stage fright", "mastery", "craft", "cooked", "mid", "based", "ate", "valid"]
    },
    "spiritual_ritual": {
      "label": "Spiritual, Religious, Ritual & Existential Micro-States",
      "vad": [0.42, 0.52, 0.45],
      "decay_rate": 0.02,
      "ekman": null,
      "panksepp": null,
      "neuro": {"serotonin": 0.55, "oxytocin": 0.55, "endorphins": 0.45, "dopamine": 0.35, "cortisol": -0.45, "norepinephrine": 0.2},
      "need_deltas": {"meaning": 0.5, "belonging": 0.25},
      "action_tendency": "repair",
      "somatic": ["kneeling stillness", "hushed voice", "trembling awe"],
      "tokens": ["mysterium", "dark night", "absolution", "blessing", "deconstruction", "apostasy", "spiritual bypass", "communion", "pilgrimage", "omen", "jinxed", "curse", "karma", "prayer", "piety", "penance", "sacred", "ishq", "junoon"]
    },
    "nature_weather_time": {
      "label": "Nature, Weather, Time & Spatial Micro-Emotions",
      "vad": [0.45, 0.32, 0.56],
      "decay_rate": 0.05,
      "ekman": null,
      "panksepp": null,
      "neuro": {"serotonin": 0.5, "endorphins": 0.35, "cortisol": -0.5, "dopamine": 0.25, "oxytocin": 0.2, "norepinephrine": 0.1},
      "need_deltas": {"safety": 0.2, "meaning": 0.2},
      "action_tendency": "cope",
      "somatic": ["slow deep breath", "relaxed jaw", "soft visual focus"],
      "tokens": ["biophilia", "wilderness", "forest", "thunder", "storm", "eclipse", "golden hour", "sunset", "twilight", "dusk", "midnight", "3 am", "time poverty", "time affluence", "friday", "new year", "birthday", "solstice", "desert", "ocean", "lachesism", "ruckkehrunruhe"]
    },
    "paradoxical_silence": {
      "label": "Paradoxical Physiological Mismatches & Silence",
      "vad": [-0.1, 0.35, 0.38],
      "decay_rate": 0.06,
      "ekman": null,
      "panksepp": null,
      "neuro": {"cortisol": 0.25, "oxytocin": 0.1, "norepinephrine": 0.2, "serotonin": 0.0, "dopamine": 0.0, "endorphins": 0.0},
      "need_deltas": {},
      "action_tendency": "freeze",
      "somatic": ["silence", "mixed autonomic cue", "held breath"],
      "tokens": ["silence", "silent treatment", "quiet", "slap-happy", "yawn", "blush", "tears of joy", "nervous laugh", "stomach drop", "faint", "nodus tollens", "anecdoche", "occhiolism", "liberosis"]
    },
    "slang_informal": {
      "label": "Modern Slang, Irony & Informal Register",
      "vad": [0.05, 0.62, 0.52],
      "decay_rate": 0.08,
      "ekman": null,
      "panksepp": "PLAY",
      "neuro": {"dopamine": 0.45, "norepinephrine": 0.35, "endorphins": 0.25, "serotonin": 0.1, "oxytocin": 0.15, "cortisol": 0.1},
      "need_deltas": {"belonging": 0.15},
      "action_tendency": "signal",
      "somatic": ["ironic smirk", "expressive gesture"],
      "tokens": ["copium", "hopium", "rent-free", "no cap", "fr", "lowkey", "highkey", "beige flag", "red flag", "green flag", "baper", "kalsarikannit", "chutzpah", "haragei", "haya", "wuliao"]
    }
  },
  "modifiers": {
    "diminishers": {
      "slightly": 0.45,
      "barely": 0.3,
      "faintly": 0.35,
      "somewhat": 0.55,
      "kinda": 0.6,
      "mildly": 0.45,
      "vaguely": 0.4,
      "lightly": 0.45,
      "almost": 0.5,
      "lowkey": 0.55,
      "just": 0.65,
      "maybe": 0.6,
      "a bit": 0.5,
      "kind of": 0.6,
      "sort of": 0.6
    },
    "intensifiers": {
      "very": 1.35,
      "deeply": 1.5,
      "intensely": 1.6,
      "fiercely": 1.65,
      "wildly": 1.6,
      "terribly": 1.6,
      "overwhelmingly": 1.8,
      "profoundly": 1.65,
      "acutely": 1.55,
      "bitterly": 1.6,
      "desperately": 1.75,
      "utterly": 1.85,
      "really": 1.3,
      "so": 1.35,
      "super": 1.45,
      "extremely": 1.7,
      "highkey": 1.5,
      "no cap": 1.3,
      "fr": 1.25
    },
    "absolutes": {
      "always": 1.9,
      "never": 1.9,
      "completely": 1.95,
      "totally": 1.9,
      "absolutely": 2.0,
      "forever": 1.9,
      "literally": 1.5,
      "everything": 1.75,
      "nothing": 1.75,
      "everyone": 1.7,
      "nobody": 1.75
    },
    "negations": [
      "not",
      "no",
      "never",
      "none",
      "neither",
      "nor",
      "without",
      "hardly",
      "scarcely",
      "can't",
      "cannot",
      "don't",
      "doesn't",
      "didn't",
      "won't",
      "wouldn't",
      "shouldn't",
      "isn't",
      "aren't",
      "wasn't",
      "weren't"
    ]
  },
  "polysemy_flips": {
    "fine.": {
      "trigger": "short_period_or_flat_tone",
      "override_family": "anger_hostility",
      "vad": [-0.55, 0.48, 0.55],
      "note": "Abrupt 'Fine.' signals cold resentment, shutdown, or suppressed anger rather than peace."
    },
    "whatever": {
      "trigger": "dismissive",
      "override_family": "anger_hostility",
      "vad": [-0.5, 0.42, 0.72],
      "note": "Signals contempt, dismissal, or hurt withdrawal."
    },
    "must be nice": {
      "trigger": "phrase_match",
      "override_family": "social_status_power",
      "vad": [-0.45, 0.52, 0.45],
      "note": "Commonly encodes bitter envy or resentment masked as polite praise."
    },
    "i'm good": {
      "trigger": "phrase_match",
      "override_family": "paradoxical_silence",
      "vad": [0.1, 0.2, 0.65],
      "note": "Can be calm boundary OR painful deflection/self-reliance."
    },
    "never mind": {
      "trigger": "phrase_match",
      "override_family": "sadness_grief",
      "vad": [-0.45, 0.3, 0.35],
      "note": "Often signals disappointment, feeling unheard, or hurt withdrawal."
    },
    "sorry you feel that way": {
      "trigger": "phrase_match",
      "override_family": "anger_hostility",
      "vad": [-0.5, 0.45, 0.85],
      "note": "Non-apology / invalidation; typically escalates resentment and contempt."
    },
    "good for you": {
      "trigger": "cold_or_period",
      "override_family": "social_status_power",
      "vad": [-0.35, 0.4, 0.78],
      "note": "Warm when genuine; condescending or envious when flat."
    },
    "interesting.": {
      "trigger": "short_period_or_flat_tone",
      "override_family": "surprise_curiosity",
      "vad": [-0.2, 0.38, 0.58],
      "note": "Flat 'Interesting.' flips from curiosity to skepticism or polite disapproval."
    }
  },
  "masking_rules": {
    "anger_hostility": ["fear_anxiety", "sadness_grief", "self_conscious_moral"],
    "social_status_power": ["fear_anxiety", "sadness_grief", "self_conscious_moral"],
    "paradoxical_silence": ["sadness_grief", "fear_anxiety", "somatic_drive"],
    "humor_play": ["fear_anxiety", "sadness_grief"]
  },
  "transition_rules": [
    {"from": "fear_anxiety", "threshold": 0.65, "if_dominance_gt": 0.55, "to": "anger_hostility", "weight": 0.4, "reason": "Control reclaimed: anger acts as shield emotion"},
    {"from": "anger_hostility", "threshold": 0.75, "if_arousal_gt": 0.8, "to": "somatic_drive", "weight": 0.3, "reason": "Prolonged high arousal causes exhaustion"},
    {"from": "sadness_grief", "threshold": 0.8, "if_dominance_lt": 0.25, "to": "clinical_dysregulated", "weight": 0.25, "reason": "Extreme helplessness risks shutdown/blunting"},
    {"from": "joy_fulfillment", "threshold": 0.85, "if_dominance_gt": 0.9, "to": "social_status_power", "weight": 0.25, "reason": "Unchecked peak triumph drifts toward hubris"},
    {"from": "surprise_curiosity", "threshold": 0.6, "if_valence_gt": 0.2, "to": "agency_volition", "weight": 0.35, "reason": "Positive curiosity fuels focused exploration/flow"}
  ],
  "display_rules": {
    "open": {"intensify": 1.0, "mask_negative_threshold": 2.0, "poker_face": false},
    "stoic": {"intensify": 0.45, "mask_negative_threshold": 0.6, "poker_face": true},
    "polite_mask": {"intensify": 0.7, "mask_negative_threshold": 0.35, "poker_face": false}
  },
  "cognitive_distortions": {
    "all_or_nothing": ["always", "never", "ruined", "worthless", "perfect", "completely", "totally"],
    "catastrophizing": ["disaster", "end of the world", "nightmare", "unbearable", "ruined forever", "doomed"],
    "mind_reading": ["they think i'm", "obviously hate", "just know they"],
    "should_tyranny": ["should have", "must always", "ought to", "have to"],
    "global_labeling": ["loser", "monster", "failure", "evil", "pathetic", "toxic"]
  }
};
