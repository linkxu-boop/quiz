import React, { useState, useMemo } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Trophy, 
  Target, 
  Zap, 
  ShieldAlert, 
  Lightbulb,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  MessageSquareText,
  TrendingUp
} from 'lucide-react';

// --- 类型定义 ---

interface Scores {
  TB: number; // 技术视角 (T) vs 业务视角 (B)
  SP: number; // 个人能力 (P) vs 系统流程 (S)
  EC: number; // 效率优先 (E) vs 严谨一致 (C)
  GT: number; // 极客崇拜 (G) vs 协作至上 (T)
  LE: number; // 逻辑对错 (L) vs 共情动机 (E)
}

interface Persona {
  id: string;
  name: string;
  condition: (s: Scores) => boolean;
  desc: string;
  pros: string[];
  cons: string[];
  scenarios: { issue: string; reaction: string; solution: string }[];
}

// --- 数据配置 ---

const DIMENSIONS: Record<keyof Scores, { name: string; left: string; right: string; desc: string }> = {
  TB: { name: '决策权重', left: '技术视角', right: '业务视角', desc: '在资源有限时，优先保证架构质量还是业务交付？' },
  SP: { name: '解决路径', left: '个人英雄', right: '系统流程', desc: '面对难题是靠大牛突破，还是靠流程和机制规避风险？' },
  EC: { name: '管理抓手', left: '结果导向', right: '过程标准', desc: '只要结果好就行，还是必须遵循标准化的开发过程？' },
  GT: { name: '人才理念', left: '极客密度', right: '组织协同', desc: '倾向于雇佣硬核天才，还是善于沟通的六边形战士？' },
  LE: { name: '沟通底层', left: '纯粹逻辑', right: '共情理解', desc: '沟通时对事不对人，还是先处理情绪再处理问题？' }
};

const QUESTIONS = [
  { id: 1, dim: 'TB', text: '当业务方提出一个“虽然紧急但会引入技术债”的需求时：', a: '极力拒绝，坚持架构底线', b: '接受需求，承诺后续偿还' },
  { id: 2, dim: 'TB', text: '你如何评价“为了重构而重构”？', a: '是消除隐性故障的必要投资', b: '是浪费业务资源的职业不专业表现' },
  { id: 3, dim: 'SP', text: '线上突发严重故障且原因未知，你会：', a: '亲自登录服务器排查并紧急修复', b: '组织会议，调动专家并确保流程合规' },
  { id: 4, dim: 'SP', text: '对于核心模块，你更倾向于：', a: '交由某位不可替代的大牛全权负责', b: '强制推行交叉培训，确保谁走都能接手' },
  { id: 5, dim: 'EC', text: '如果一位成员总是能按时交付高质量代码，但从不写文档：', a: '可以容忍，毕竟结果是好的', b: '不可接受，这破坏了工程的一致性' },
  { id: 6, dim: 'EC', text: '面对多变的业务环境，开发流程应该：', a: '灵活适配，为了速度可以简化环节', b: '固定严谨，任何环节缺失都意味着风险' },
  { id: 7, dim: 'GT', text: '团队中出现一个技术极强但极度不合群的“刺头”：', a: '想尽办法留住他，他是团队的技术资产', b: '如果他不改善协作，哪怕再强也会劝退' },
  { id: 8, dim: 'GT', text: '你对“全栈”和“专家”的偏好是：', a: '希望每个人都是某个领域的绝对权威', b: '希望每个人都是多面手，具备协作便利性' },
  { id: 9, dim: 'LE', text: '进行代码评审（CR）时，你的反馈风格是：', a: '直接指出所有逻辑漏洞，不带感情色彩', b: '先赞扬闪光点，通过启发式提问引导纠错' },
  { id: 10, dim: 'LE', text: '当成员工作表现下滑，你沟通的切入点通常是：', a: '讨论绩效指标和技术能力的差距', b: '询问其个人生活状态或心理压力源' },
];

const DEGREE_OPTIONS = [
  { label: '非常符合 A', score: -2, bgColor: 'bg-blue-600', hoverColor: 'hover:bg-blue-700' },
  { label: '比较符合 A', score: -1, bgColor: 'bg-blue-400', hoverColor: 'hover:bg-blue-500' },
  { label: '比较符合 B', score: 1, bgColor: 'bg-indigo-400', hoverColor: 'hover:bg-indigo-500' },
  { label: '非常符合 B', score: 2, bgColor: 'bg-indigo-600', hoverColor: 'hover:bg-indigo-700' },
];

const PERSONAS: Persona[] = [
  { 
    id: 'dictator', 
    name: '硬核指挥官', 
    condition: (s) => s.TB < 0 && s.SP < 0 && s.LE < 0,
    desc: '你凭借无可置疑的技术权威引领团队，认为“逻辑”是管理的第一通行证。',
    pros: ['技术壁垒极高', '决策速度极快', '团队专业度高'],
    cons: ['易造成单点故障', '团队成员缺乏决策参与感', '高压下士气易碎'],
    scenarios: [
      { issue: '大促前夕发现潜在重构点', reaction: '强行要求全员加班进行底层修正。', solution: '建立“技术债”看板，将技术风险量化为业务指标再做决策。' },
      { issue: '核心极客要离职', reaction: '感到愤怒并试图通过技术辩论挽留。', solution: '建立知识传承制度，通过“文档+导师制”降低个人依赖。' }
    ]
  },
  { 
    id: 'coach', 
    name: '敏捷教练', 
    condition: (s) => s.TB > 0 && s.SP > 0 && s.LE > 0,
    desc: '你视管理为“服务”，擅长通过消除障碍和情感联结来构建高自驱团队。',
    pros: ['极高的组织韧性', '响应业务变动极快', '人才留存率高'],
    cons: ['技术标准可能滑坡', '决策过程冗长', '易在冲突中妥协'],
    scenarios: [
      { issue: '技术方案争议不下', reaction: '反复讨论试图寻找各方共识。', solution: '设定讨论截止时间，并在争议时行使 Leader 的“独断权”。' },
      { issue: '业务方需求频繁变更', reaction: '为了维持关系全盘接受，团队疲于奔命。', solution: '学会使用“吞吐量管理”和“需求排期表”与业务方对齐成本。' }
    ]
  },
  { 
    id: 'sergeant', 
    name: '铁血教官', 
    condition: (s) => s.SP > 0 && s.EC > 0 && s.LE < 0,
    desc: '你相信“系统”优于“人”，通过标准化的流水线作业确保交付的极致确定性。',
    pros: ['工业级交付质量', '人员极易互换', '风险透明可控'],
    cons: ['抹杀个体创造力', '顶尖天才程序员感到压抑', '流程成本沉重'],
    scenarios: [
      { issue: '业务急需上线', reaction: '因为不合规范（如单元测试不足）坚决不发布。', solution: '设计“紧急发布通道”，但设定自动化的延后补偿流程。' },
      { issue: '团队缺乏创新', reaction: '认为规范就是创新，不鼓励计划外的尝试。', solution: '设立“20%黑客时间”，允许在标准之外进行小规模试验。' }
    ]
  },
  { 
    id: 'diplomat', 
    name: '务实外交官', 
    condition: (s) => s.TB > 0 && s.LE > 0 && s.SP < 0,
    desc: '你是业务与技术的桥梁，擅长博弈与权衡，在不确定性中寻找最优路径。',
    pros: ['极佳的外部评价', '资源获取能力强', '业务视角极其敏锐'],
    cons: ['技术债极高', '核心开发者可能觉得你“外行”', '长期容易平庸化'],
    scenarios: [
      { issue: '架构质量持续下降', reaction: '认为只要业务在涨，架构烂一点可以接受。', solution: '强制推行“技术日”，每月固定一天只做优化不做需求。' },
      { issue: '团队内部技术之争', reaction: '和稀泥，试图让双方都开心。', solution: '建立“架构委员会”，通过客观的技术委员会制度决策而非主观协调。' }
    ]
  }
];

const DEFAULT_PERSONA: Persona = { 
  id: 'balanced', 
  name: '均衡型 Leader',
  desc: '你是一个“情境领导者”，能够根据团队成熟度和业务压力动态调整你的管理手段。',
  pros: ['适应性极广', '没有明显的管理盲区', '情绪极其稳定'],
  cons: ['特点不够鲜明', '成员有时难以琢磨你的底线'],
  scenarios: [
    { issue: '面对突发压力', reaction: '可能会陷入决策犹豫，试图寻找完美平衡点。', solution: '明确定义核心底线（如：安全与性能），在底线之外拥抱灵活性。' }
  ]
};

// --- 核心组件 ---

const IntensityBar = ({ label, score, left, right }: { label: string; score: number; left: string; right: string }) => {
  // score 范围 -4 到 4
  const percentage = ((score + 4) / 8) * 100;
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
        <span>{left}</span>
        <span className="text-slate-800">{label}</span>
        <span>{right}</span>
      </div>
      <div className="h-3 bg-slate-100 rounded-full relative overflow-hidden shadow-inner border border-slate-200">
        <div 
          className={`absolute h-full transition-all duration-1000 ${score < 0 ? 'bg-blue-500' : 'bg-indigo-500'}`}
          style={{ 
            width: `${Math.abs(score / 8) * 100}%`, 
            left: score < 0 ? `${percentage}%` : '50%',
          }}
        />
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white z-20 shadow-sm" />
      </div>
    </div>
  );
};

const RadarChart = ({ scores }: { scores: Scores }) => {
  const size = 260;
  const center = size / 2;
  const radius = size * 0.35;
  const dims = Object.keys(DIMENSIONS) as (keyof Scores)[];
  const angleStep = (Math.PI * 2) / dims.length;

  // 雷达图逻辑：中心是 0，外圈是最大强度（绝对值 4）
  const points = dims.map((dim, i) => {
    const intensity = Math.abs(scores[dim]) / 4; // 强度 0-1
    const r = radius * 0.2 + radius * 0.8 * intensity;
    const angle = i * angleStep - Math.PI / 2;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  });

  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <div className="relative w-full flex justify-center py-6">
      <svg width={size} height={size} className="overflow-visible">
        {/* 背景环 */}
        {[0.25, 0.5, 0.75, 1].map((scale, idx) => (
          <circle
            key={idx}
            cx={center}
            cy={center}
            r={radius * scale}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray={idx === 3 ? "0" : "4"}
          />
        ))}
        {/* 维度轴线 */}
        {dims.map((_, i) => {
          const angle = i * angleStep - Math.PI / 2;
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={center + radius * Math.cos(angle)}
              y2={center + radius * Math.sin(angle)}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          );
        })}
        {/* 数据分布 */}
        <path d={pathData} fill="rgba(59, 130, 246, 0.2)" stroke="#3b82f6" strokeWidth="3" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="5" fill="#3b82f6" className="shadow-lg" />
        ))}
        {/* 标签 */}
        {dims.map((dim, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const labelR = radius + 30;
          return (
            <text
              key={i}
              x={center + labelR * Math.cos(angle)}
              y={center + labelR * Math.sin(angle)}
              textAnchor="middle"
              className="text-[10px] font-black fill-slate-400 uppercase"
            >
              {DIMENSIONS[dim].name}
            </text>
          );
        })}
      </svg>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[8px] font-bold text-slate-300 pointer-events-none">
        均衡
      </div>
    </div>
  );
};

// --- 主应用 ---

export default function App() {
  const [step, setStep] = useState<'intro' | 'test' | 'result'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ dim: keyof Scores; score: number }[]>([]);

  const handleStart = () => {
    setAnswers([]);
    setCurrentIndex(0);
    setStep('test');
  };

  const handleSelect = (score: number) => {
    const newAnswers = [...answers, { dim: QUESTIONS[currentIndex].dim as keyof Scores, score }];
    setAnswers(newAnswers);
    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setStep('result');
    }
  };

  const scores = useMemo(() => {
    const s: Scores = { TB: 0, SP: 0, EC: 0, GT: 0, LE: 0 };
    answers.forEach(a => { s[a.dim] += a.score; });
    return s;
  }, [answers]);

  const persona = useMemo(() => {
    if (step !== 'result') return DEFAULT_PERSONA;
    return PERSONAS.find(p => p.condition(scores)) || DEFAULT_PERSONA;
  }, [scores, step]);

  const progress = ((currentIndex + 1) / QUESTIONS.length) * 100;

  if (step === 'intro') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 space-y-10 border border-slate-100">
          <div className="w-24 h-24 bg-gradient-to-br from-slate-900 to-slate-700 rounded-3xl flex items-center justify-center shadow-2xl mx-auto transform -rotate-3">
            <BarChart3 className="text-white w-12 h-12" />
          </div>
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">T-MBTI <span className="text-blue-600">Expert</span></h1>
            <p className="text-slate-400 text-sm font-bold tracking-widest uppercase">技术管理者原色深度测评</p>
          </div>
          <div className="space-y-4">
             <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4">
               <Zap className="w-6 h-6 text-blue-500 shrink-0" />
               <p className="text-xs text-blue-800 font-medium leading-relaxed">
                 <strong>线性光谱度量</strong>：取代非黑即白的选择，捕捉细微的管理偏好强度。
               </p>
             </div>
             <div className="p-5 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-4">
               <ShieldAlert className="w-6 h-6 text-indigo-500 shrink-0" />
               <p className="text-xs text-indigo-800 font-medium leading-relaxed">
                 <strong>实战场景建议</strong>：不仅告诉你是什么类型，还告诉你该类型在真实工作中会踩哪些坑。
               </p>
             </div>
          </div>
          <button 
            onClick={handleStart}
            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl active:scale-95"
          >
            开启测评 <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    );
  }

  if (step === 'test') {
    const q = QUESTIONS[currentIndex];
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-[3rem] shadow-2xl p-10 md:p-14 space-y-12 border border-slate-100">
          
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest">
                  Dimension: {DIMENSIONS[q.dim as keyof typeof DIMENSIONS].name}
                </span>
                <p className="text-[10px] text-slate-400 font-bold">{DIMENSIONS[q.dim as keyof typeof DIMENSIONS].desc}</p>
              </div>
              <span className="text-xs font-black text-slate-300">{currentIndex + 1} / {QUESTIONS.length}</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
              <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="space-y-10">
            <h2 className="text-2xl font-black text-slate-900 leading-tight text-center px-4">
              {q.text}
            </h2>

            <div className="space-y-8">
              {/* 核心改动：横向光谱排列 */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between text-xs font-black text-slate-400 px-2 italic">
                  <span>← 倾向 A: {q.a}</span>
                  <span>倾向 B: {q.b} →</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {DEGREE_OPTIONS.map((opt) => (
                    <button 
                      key={opt.score}
                      onClick={() => handleSelect(opt.score)}
                      className={`py-6 rounded-2xl border-2 border-transparent text-white font-black text-xs transition-all active:scale-95 shadow-md flex flex-col items-center justify-center gap-1 ${opt.bgColor} ${opt.hoverColor}`}
                    >
                      <span>{opt.label.split(' ')[0]}</span>
                      <span className="opacity-70">{opt.label.split(' ')[1]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-8 border-t border-slate-100">
            <button 
              disabled={currentIndex === 0}
              onClick={() => {
                setCurrentIndex(currentIndex - 1);
                setAnswers(answers.slice(0, -1));
              }}
              className="text-xs font-black text-slate-400 hover:text-slate-900 disabled:opacity-0 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> 返回上一步
            </button>
            <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
              Context-Aware Analysis
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* 顶部主卡片 */}
        <div className="bg-white rounded-[3.5rem] p-10 md:p-14 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-14">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-slate-900 text-white text-[10px] font-black rounded-full uppercase tracking-[0.2em] shadow-xl">
              <Trophy className="w-4 h-4 text-yellow-400" /> Result Profile
            </div>
            <div className="space-y-4">
              <h1 className="text-6xl font-black text-slate-900 tracking-tighter leading-none">
                {persona.name}
              </h1>
              <p className="text-slate-500 text-lg font-bold leading-relaxed max-w-xl">
                {persona.desc}
              </p>
            </div>
          </div>
          <div className="shrink-0 bg-slate-50 p-8 rounded-[3rem] border border-slate-200 shadow-inner">
             <RadarChart scores={scores} />
             <p className="text-center text-[10px] font-black text-slate-400 uppercase mt-4">偏好强度分布图</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 偏好详情 */}
          <div className="lg:col-span-1 bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 space-y-8">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest border-b border-slate-100 pb-4">
              <TrendingUp className="w-5 h-5 text-blue-600" /> 维度偏好光谱
            </h3>
            <div className="space-y-8">
              {Object.keys(DIMENSIONS).map(dim => (
                <IntensityBar 
                  key={dim}
                  label={DIMENSIONS[dim as keyof Scores].name}
                  score={scores[dim as keyof Scores]}
                  left={DIMENSIONS[dim as keyof Scores].left}
                  right={DIMENSIONS[dim as keyof Scores].right}
                />
              ))}
            </div>
          </div>

          {/* 实战建议与场景 */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 优劣势 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-4">
                <div className="flex items-center gap-2 text-blue-400 font-black text-xs uppercase tracking-widest">
                  <CheckCircle2 className="w-4 h-4" /> Core Strengths
                </div>
                <div className="space-y-2">
                  {persona.pros.map((p, i) => (
                    <div key={i} className="text-sm font-bold bg-white/5 p-3 rounded-xl border border-white/10">{p}</div>
                  ))}
                </div>
              </div>
              <div className="bg-orange-50 rounded-[2.5rem] p-8 border border-orange-100 space-y-4">
                <div className="flex items-center gap-2 text-orange-600 font-black text-xs uppercase tracking-widest">
                  <ShieldAlert className="w-4 h-4" /> Potential Risks
                </div>
                <div className="space-y-2">
                  {persona.cons.map((c, i) => (
                    <div key={i} className="text-sm font-bold bg-white p-3 rounded-xl border border-orange-200 text-orange-800">{c}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* 实战场景：这是用户最关心的部分 */}
            <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100 space-y-8">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest">
                <MessageSquareText className="w-5 h-5 text-indigo-600" /> 典型实战挑战场景分析
              </h3>
              <div className="space-y-6">
                {persona.scenarios.map((sc, i) => (
                  <div key={i} className="group p-6 bg-slate-50 rounded-3xl space-y-4 border border-transparent hover:border-indigo-200 transition-all">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shrink-0">!</div>
                      <div className="space-y-1">
                        <p className="text-xs font-black text-slate-400 uppercase">挑战场景</p>
                        <p className="text-base font-bold text-slate-800">{sc.issue}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
                        <p className="text-[10px] font-black text-red-400 uppercase mb-1">你的直觉反应可能</p>
                        <p className="text-xs font-bold text-red-800">{sc.reaction}</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
                        <p className="text-[10px] font-black text-green-500 uppercase mb-1">进阶建议方案</p>
                        <p className="text-xs font-bold text-green-800">{sc.solution}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 结语 */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white flex items-center justify-between">
              <div className="space-y-1">
                <h4 className="text-lg font-black italic">Management is an Art of Balance.</h4>
                <p className="text-xs opacity-70">没有完美的管理者，只有在特定场景下最合适的领导力表达。</p>
              </div>
              <button 
                onClick={handleStart}
                className="px-6 py-3 bg-white text-blue-600 rounded-xl font-black text-xs hover:bg-slate-100 transition-all"
              >
                重新开始测评
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
