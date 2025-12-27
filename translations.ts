
import { Language } from './types';

export const TRANSLATIONS = {
  zh: {
    appTitle: "灵韵",
    appSubtitle: "AI",
    processing: "核心算力接入中...",
    processingSub: "正在解析生物特征数据",
    processingHair: "正在构建发型模型...",
    processingHairSub: "AI 设计师正在绘图",
    processingFortune: "星象数据同步中...",
    processingFortuneSub: "连接命理知识库",
    errorTitle: "连接中断",
    errorRetry: "立即重试",
    errorBack: "返回菜单",
    feedback: "反馈",
    tapToFlip: "点击翻转",
    
    // Features
    SYS_01_TITLE: "发质诊断",
    SYS_01_DESC: "深度分析发丝纹理与健康度，生成专业护理方案。",
    SYS_01_BTN: "启动扫描",
    
    SYS_02_TITLE: "肤质检测",
    SYS_02_DESC: "识别皮肤屏障、毛孔与纹理状态，定制护肤流程。",
    SYS_02_BTN: "开始检测",
    
    SYS_03_TITLE: "AI 造型师",
    SYS_03_DESC: "基于脸型特征，智能生成多款专属发型预览图。",
    SYS_03_BTN: "生成发型",
    
    SYS_04_TITLE: "面相运势",
    SYS_04_DESC: "结合传统面相学与星象数据，解读流月运程。",
    SYS_04_BTN: "开启解读",

    // Camera
    camReady: "系统就绪 // 请对准面部",
    camScanning: "扫描中...",
    camAlbum: "相册",
    camPermission: "无法访问相机，请允许权限或使用相册上传。",
    
    // Result
    resBack: "返回",
    resHome: "返回首页",
    resRegen: "不满意？换一换",
    resTitleHair: "发质健康报告",
    resTitleSkin: "肤质深度解析",
    resTitleFortune: "面相运势解读",
    resTitleStyle: "专属发型设计",
    resTitleDefault: "分析报告",
    resRecStyles: "推荐发型",

    // Fortune Form
    formTitle: "个人信息",
    formDesc: "为了准确解读您的运势，灵韵需要知晓您的生辰方位。",
    formDate: "出生日期",
    formLoc: "当前所在地",
    formLocPlaceholder: "城市，区县",
    formCancel: "取消",
    formSubmit: "开始解读",
    
    // Feedback
    fbTitle: "产品反馈",
    fbDesc: "您的建议是我们进化的动力。",
    fbPlaceholder: "请输入您的反馈...",
    fbSubmit: "提交反馈",
    fbThanks: "感谢您的反馈",
    fbReceived: "我们已收到您的建议。",
  },
  en: {
    appTitle: "AURA",
    appSubtitle: "AI",
    processing: "Processing...",
    processingSub: "Analyzing biometric data",
    processingHair: "Generating Models...",
    processingHairSub: "AI Stylist is drawing",
    processingFortune: "Syncing Astral Data...",
    processingFortuneSub: "Connecting to metaphysics database",
    errorTitle: "Connection Lost",
    errorRetry: "Retry Now",
    errorBack: "Back to Menu",
    feedback: "Feedback",
    tapToFlip: "TAP TO FLIP",

    // Features
    SYS_01_TITLE: "Hair Scan",
    SYS_01_DESC: "Deep analysis of hair texture and health with professional care plans.",
    SYS_01_BTN: "Start Scan",
    
    SYS_02_TITLE: "Skin AI",
    SYS_02_DESC: "Identify skin barrier, pores, and texture status with custom routines.",
    SYS_02_BTN: "Analyze Skin",
    
    SYS_03_TITLE: "AI Stylist",
    SYS_03_DESC: "Generate exclusive hairstyle previews based on your face shape.",
    SYS_03_BTN: "Generate",
    
    SYS_04_TITLE: "Face Reading",
    SYS_04_DESC: "Decode your fortune using traditional physiognomy and astrology.",
    SYS_04_BTN: "Read Fate",

    // Camera
    camReady: "SYSTEM READY // ALIGN FACE",
    camScanning: "SCANNING...",
    camAlbum: "ALBUM",
    camPermission: "Camera access denied. Please enable permissions or use upload.",

    // Result
    resBack: "Back",
    resHome: "Home",
    resRegen: "Regenerate",
    resTitleHair: "Hair Health Report",
    resTitleSkin: "Skin Deep Analysis",
    resTitleFortune: "Physiognomy Reading",
    resTitleStyle: "Hairstyle Design",
    resTitleDefault: "Analysis Report",
    resRecStyles: "Recommended Styles",

    // Fortune Form
    formTitle: "Personal Info",
    formDesc: "To accurately decode your fortune, Aura needs your birth details.",
    formDate: "Date of Birth",
    formLoc: "Current Location",
    formLocPlaceholder: "City, Region",
    formCancel: "Cancel",
    formSubmit: "Start Reading",

    // Feedback
    fbTitle: "Feedback",
    fbDesc: "Help us improve Aura AI.",
    fbPlaceholder: "Enter your feedback...",
    fbSubmit: "Submit",
    fbThanks: "Thank You",
    fbReceived: "We have received your feedback.",
  }
};

export const getT = (lang: Language) => TRANSLATIONS[lang];
