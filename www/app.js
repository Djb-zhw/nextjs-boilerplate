
const { createApp, ref, reactive, computed, watch, onMounted, nextTick, onBeforeUnmount } = Vue;

/* ==================== CPU分类树配置（严格按 business-rule.md）==================== */

// AMD各系列独立配置：gen = 代数列表，genSuffix = 各代数后缀白名单
const AMD_SERIES_CONFIG = {
  R3: {
    gen: [
      '锐龙1000( AM4 DDR4)',
      '锐龙2000( AM4 DDR4)',
      '锐龙3000( AM4 DDR4)',
      '锐龙4000G( AM4 DDR4)',
      '锐龙5000( AM4 DDR4)'
    ],
    genSuffix: {
      '锐龙1000( AM4 DDR4)': ['无','X（XT）'],
      '锐龙2000( AM4 DDR4)': ['G（GE）'],
      '锐龙3000( AM4 DDR4)': ['无','X（XT）','G（GE）'],
      '锐龙4000G( AM4 DDR4)': ['无','G（GE）'],
      '锐龙5000( AM4 DDR4)': ['G（GE）']
    }
  },
  R5: {
    gen: [
      '锐龙1000( AM4 DDR4)','锐龙2000( AM4 DDR4)','锐龙3000( AM4 DDR4)',
      '锐龙4000G( AM4 DDR4)','锐龙5000( AM4 DDR4)','锐龙7000(AM5 DDR5)',
      '锐龙8000G(AM5 DDR5)','锐龙9000(AM5 DDR5)'
    ],
    genSuffix: {
      '锐龙1000( AM4 DDR4)': ['无','X（XT）'],
      '锐龙2000( AM4 DDR4)': ['无','X（XT）','G（GE）'],
      '锐龙3000( AM4 DDR4)': ['无','X（XT）','G（GE）'],
      '锐龙4000G( AM4 DDR4)': ['G（GE）'],
      '锐龙5000( AM4 DDR4)': ['无','X（XT）','G（GE）','X3D'],
      '锐龙7000(AM5 DDR5)': ['无','X（XT）','F'],
      '锐龙8000G(AM5 DDR5)': ['G（GE）'],
      '锐龙9000(AM5 DDR5)': ['X（XT）']
    }
  },
  R7: {
    gen: [
      '锐龙1000( AM4 DDR4)','锐龙2000( AM4 DDR4)','锐龙3000( AM4 DDR4)',
      '锐龙4000G( AM4 DDR4)','锐龙5000( AM4 DDR4)','锐龙7000(AM5 DDR5)',
      '锐龙8000G(AM5 DDR5)','锐龙9000(AM5 DDR5)'
    ],
    genSuffix: {
      '锐龙1000( AM4 DDR4)': ['无','X（XT）'],
      '锐龙2000( AM4 DDR4)': ['无','X（XT）','G（GE）'],
      '锐龙3000( AM4 DDR4)': ['无','X（XT）','G（GE）'],
      '锐龙4000G( AM4 DDR4)': ['G（GE）'],
      '锐龙5000( AM4 DDR4)': ['无','X（XT）','G（GE）','X3D'],
      '锐龙7000(AM5 DDR5)': ['无','X（XT）','F','X3D'],
      '锐龙8000G(AM5 DDR5)': ['G（GE）'],
      '锐龙9000(AM5 DDR5)': ['X（XT）','X3D']
    }
  },
  R9: {
    gen: [
      '锐龙1000( AM4 DDR4)','锐龙2000( AM4 DDR4)','锐龙3000( AM4 DDR4)',
      '锐龙4000G( AM4 DDR4)','锐龙5000( AM4 DDR4)','锐龙7000(AM5 DDR5)',
      '锐龙8000G(AM5 DDR5)','锐龙9000(AM5 DDR5)'
    ],
    genSuffix: {
      '锐龙1000( AM4 DDR4)': ['无','X（XT）'],
      '锐龙2000( AM4 DDR4)': ['无','X（XT）'],
      '锐龙3000( AM4 DDR4)': ['无','X（XT）'],
      '锐龙4000G( AM4 DDR4)': ['G（GE）'],
      '锐龙5000( AM4 DDR4)': ['无','X（XT）','X3D'],
      '锐龙7000(AM5 DDR5)': ['无','X（XT）','F','X3D'],
      '锐龙8000G(AM5 DDR5)': ['G（GE）'],
      '锐龙9000(AM5 DDR5)': ['X（XT）','X3D']
    }
  }
};

// Intel代数通用列表
const INTEL_GEN = [
  '10代酷睿 LGA1200 DDR4',
  '11代酷睿 LGA1200 DDR4',
  '12代酷睿 LGA1700 DDR4/DDR5',
  '13代酷睿 LGA1700 DDR4/DDR5',
  '14代酷睿 LGA1700 DDR4/DDR5'
];

// Intel各系列独立配置
const INTEL_SERIES_CONFIG = {
  i3: {
    gen: INTEL_GEN,
    genSuffix: {
      '10代酷睿 LGA1200 DDR4': ['无','F','T'],
      '11代酷睿 LGA1200 DDR4': ['无','F','T'],
      '12代酷睿 LGA1700 DDR4/DDR5': ['无','F','T'],
      '13代酷睿 LGA1700 DDR4/DDR5': ['无','F','T'],
      '14代酷睿 LGA1700 DDR4/DDR5': ['无','F','T']
    }
  },
  i5: {
    gen: INTEL_GEN,
    genSuffix: {
      '10代酷睿 LGA1200 DDR4': ['无','F','K（KS）','KF','T'],
      '11代酷睿 LGA1200 DDR4': ['无','F','K（KS）','KF','T'],
      '12代酷睿 LGA1700 DDR4/DDR5': ['无','F','K（KS）','KF','T'],
      '13代酷睿 LGA1700 DDR4/DDR5': ['无','F','K（KS）','KF','T'],
      '14代酷睿 LGA1700 DDR4/DDR5': ['无','F','K（KS）','KF','T']
    }
  },
  i7: {
    gen: INTEL_GEN,
    genSuffix: {
      '10代酷睿 LGA1200 DDR4': ['无','F','K（KS）','KF','T'],
      '11代酷睿 LGA1200 DDR4': ['无','F','K（KS）','KF','T'],
      '12代酷睿 LGA1700 DDR4/DDR5': ['无','F','K（KS）','KF','T'],
      '13代酷睿 LGA1700 DDR4/DDR5': ['无','F','K（KS）','KF','T'],
      '14代酷睿 LGA1700 DDR4/DDR5': ['无','F','K（KS）','KF','T']
    }
  },
  i9: {
    gen: INTEL_GEN,
    genSuffix: {
      '10代酷睿 LGA1200 DDR4': ['K（KS）','KF','T'],
      '11代酷睿 LGA1200 DDR4': ['K（KS）','KF','T'],
      '12代酷睿 LGA1700 DDR4/DDR5': ['K（KS）','KF','T'],
      '13代酷睿 LGA1700 DDR4/DDR5': ['K（KS）','KF','T'],
      '14代酷睿 LGA1700 DDR4/DDR5': ['K（KS）','KF','T']
    }
  }
};

// 品牌 → 系列映射
const SERIES_MAP = {
  AMD: ['R3','R5','R7','R9'],
  Intel: ['i3','i5','i7','i9','Ultra5','Ultra7','Ultra9']
};

// 后缀全量表（用于渲染，具体是否可选由白名单+Ultra规则控制）
const SUFFIX_MAP = {
  AMD: ['无','X（XT）','X3D','G（GE）','F'],
  Intel: ['无','K（KS）','KF','F','T','Plus']
};

const STORAGE_KEY = 'diy_cpu_parts';

/* ==================== 显卡分类树配置（三级：品牌→产品定位→型号）==================== */
const GPU_BRANDS = ['NVIDIA', 'AMD', 'Intel'];
const GPU_SERIES_MAP = {
  'NVIDIA': ['RTX 20 系列','RTX 30 系列','RTX 40 系列','RTX 50 系列','RTX A 系列'],
  'AMD':     ['RX 5000 系列','RX 6000 系列','RX 7000 系列','RX 9000 系列','Radeon PRO 系列'],
  'Intel':   ['Arc A 系列','Arc B 系列','Arc Pro A 系列','Arc Pro B 系列']
};
// 第三级：各产品定位对应的型号列表
const GPU_MODEL_MAP = {
  'RTX 20 系列': ['RTX 2060','RTX 2060 Super','RTX 2070','RTX 2070 Super','RTX 2080','RTX 2080 Super','RTX 2080 Ti'],
  'RTX 30 系列': ['RTX 3050','RTX 3060','RTX 3060 Ti','RTX 3070','RTX 3070 Ti','RTX 3080','RTX 3080 Ti','RTX 3090','RTX 3090 Ti'],
  'RTX 40 系列': ['RTX 4060','RTX 4060 Ti','RTX 4070','RTX 4070 Super','RTX 4070 Ti','RTX 4070 Ti Super','RTX 4080','RTX 4080 Super','RTX 4090 D','RTX 4090'],
  'RTX 50 系列': ['RTX 5050','RTX 5060','RTX 5060 Ti','RTX 5070','RTX 5070 Ti','RTX 5080','RTX 5090 D','RTX 5090'],
  'RTX A 系列': ['RTX A2000','RTX A4000','RTX A4500','RTX A5000','RTX A5500','RTX A6000'],
  'RX 5000 系列': ['RX 5500 XT','RX 5600','RX 5600 XT','RX 5700','RX 5700 XT'],
  'RX 6000 系列': ['RX 6400','RX 6500 XT','RX 6600','RX 6600 XT','RX 6650 XT','RX 6700','RX 6700 XT','RX 6750 XT','RX 6750 GRE','RX 6800','RX 6800 XT','RX 6900 XT','RX 6950 XT'],
  'RX 7000 系列': ['RX 7600','RX 7600 XT','RX 7700 XT','RX 7800 XT','RX 7900 GRE','RX 7900 XT','RX 7900 XTX'],
  'RX 9000 系列': ['RX 9060','RX 9070','RX 9070 XT','RX 9070 GRE'],
  'Radeon PRO 系列': ['Radeon PRO W6400','Radeon PRO W6600','Radeon PRO W6800','Radeon PRO W7500','Radeon PRO W7600','Radeon PRO W7700','Radeon PRO W7800','Radeon PRO W7900'],
  'Arc A 系列': ['Arc A310','Arc A380','Arc A580','Arc A750','Arc A770'],
  'Arc B 系列': ['Arc B570','Arc B580'],
  'Arc Pro A 系列': ['Arc Pro A40','Arc Pro A50','Arc Pro A60'],
  'Arc Pro B 系列': ['Arc Pro B50','Arc Pro B60','Arc Pro B65','Arc Pro B70']
};
const GPU_STORAGE_KEY = 'diy_gpu_parts';
// 显卡显存选项（固定，用于标记录入型号的显存大小）
const GPU_VRAM_OPTIONS = ['6GB','8GB','10GB','12GB','16GB','20G','24GB','32GB','48GB'];
// 显卡供电接口选项（固定，用于标记录入型号的供电接口类型）
const GPU_POWER_OPTIONS = ['6Pin','8Pin','8Pin×2','8Pin×3','16Pin'];

/* ==================== 主板分类树配置（三级：平台→插槽→芯片组）==================== */
const MB_PLATFORMS = ['Intel', 'AMD'];
const MB_SOCKET_MAP = {
  'Intel': ['LGA1200','LGA1700','LGA1851'],
  'AMD':   ['AM4','AM5']
};
const MB_CHIPSET_MAP = {
  'LGA1200': ['H410','H510','B460','B560','Z490','Z590'],
  'LGA1700': ['H610','B760','Z790'],
  'LGA1851': ['H810','B860','Z890'],
  'AM4':     ['A320','A520','B450','B550','X470','X570'],
  'AM5':     ['A620','B650','B850','X670','X870']
};
const MB_STORAGE_KEY = 'diy_mb_parts';
// 主板版型选项（固定，单选可取消）
const MB_SIZE_OPTIONS = ['ITX','MATX','ATX','EATX'];
// 主板内存接口数量（固定，必选）
const MB_RAM_OPTIONS = ['2','4'];
// 主板供电等级（固定，可选）
const MB_POWER_LEVELS = ['低','中','高'];
// 主板内存接口（仅 LGA1700 可选，单选可取消）
const MB_MEM_TYPE_OPTIONS = ['DDR4','DDR5'];

/* ==================== 内存分类树配置（三级：DDR代数→频率→CL时序）==================== */
const RAM_DDR = ['DDR4','DDR5'];
const RAM_SPEED_MAP = {
  'DDR4': ['2133','2400','2666','2933','3200','3333','3466','3600','3733','3800','4000'],
  'DDR5': ['4800','5200','5600','6000','6400','6600','6800','7200','7600','8000']
};
const RAM_CL_MAP = {
  // DDR4
  '2133': ['CL15'],
  '2400': ['CL16','CL17'],
  '2666': ['CL16','CL18','CL19'],
  '2933': ['CL17','CL18'],
  '3200': ['CL14','CL15','CL16','CL18','CL22'],
  '3333': ['CL16','CL18'],
  '3466': ['CL16','CL18'],
  '3600': ['CL14','CL15','CL16','CL18','CL19'],
  '3733': ['CL16','CL17','CL18'],
  '3800': ['CL16','CL18'],
  '4000': ['CL17','CL18','CL19'],
  // DDR5
  '4800': ['CL40'],
  '5200': ['CL40','CL42'],
  '5600': ['CL36','CL38','CL40','CL46'],
  '6000': ['CL28','CL30','CL32','CL36','CL38','CL40'],
  '6400': ['CL30','CL32','CL34','CL36','CL40'],
  '6600': ['CL32','CL34','CL36'],
  '6800': ['CL32','CL34','CL36','CL38'],
  '7200': ['CL34','CL36','CL38'],
  '7600': ['CL36','CL38','CL40'],
  '8000': ['CL36','CL38','CL40']
};
const RAM_STORAGE_KEY = 'diy_ram_parts';
// 内存原厂颗粒品牌（单选可取消）
const RAM_VENDOR_OPTIONS = ['海力士','三星','镁光','长鑫'];
// 内存容量（单选可取消）
const RAM_CAPACITY_OPTIONS = ['4GB','8GB','16GB','24GB','32GB','48GB','64GB'];

// 硬盘种类
const SSD_TYPES = ['机械硬盘','固态硬盘'];
// 固态硬盘型号
const SSD_MODELS = ['2.5寸 SATA SSD','M.2 固态'];
// M.2 协议
const M2_PROTOCOLS = ['M.2 SATA','M.2 NVMe'];
// M.2 NVMe 代数
const NVME_GENS = ['PCIe 3.0','PCIe 4.0','PCIe 5.0'];
// 硬盘容量（固态硬盘路线，必选）
const SSD_CAPACITY_OPTIONS = ['512GB','1TB','2TB','4TB','8TB'];
// 硬盘原厂（固态硬盘路线，可不选）
const SSD_VENDOR_OPTIONS = ['三星','海力士','铠侠','西部数据','镁光','长江存储'];
// 机械硬盘转速（必选）
const HDD_RPM_OPTIONS = ['5400RPM','7200RPM'];
// 机械硬盘容量（必选）
const HDD_CAPACITY_OPTIONS = ['1TB','2TB','3TB','4TB','6TB','8TB','10TB','20TB'];
// 机械硬盘原厂（可不选）
const HDD_VENDOR_OPTIONS = ['希捷','西部数据','东芝'];

// 电源额定功率（必选单选）
const PSU_WATT_OPTIONS = ['300','350','400','450','500','550','600','650','700','750','800','850','900','1000','1100','1200','1300','1400','1500','1600','2000'];
// 电源尺寸（必选单选）
const PSU_SIZE_OPTIONS = ['ATX（140mm）','ATX（160mm）','ATX（180mm）','SFX','SFX-L','TFX'];
// 电源显卡供电（必选多选）
const PSU_VGA_POWER_OPTIONS = ['6Pin','8Pin','8Pin×2','8Pin×3','16Pin'];
// 电源转换效率（可选单选）
const PSU_EFFICIENCY_OPTIONS = ['无认证','白牌','铜牌','银牌','金牌','白金','钛金'];
// 电源线材类型（可选单选）
const PSU_CABLE_OPTIONS = ['非模组','半模组','全模组'];

// 散热器类型
const COOLER_TYPES = ['风冷','水冷'];
// 风冷细分
const AIR_SUB_TYPES = ['下压式','塔式'];
// 塔式细分
const TOWER_SUB_TYPES = ['单塔','双塔','mini塔式'];
// 水冷类型
const WATER_TYPES = ['120','240','280','360','420'];
// 散热器插槽（可多选）
const COOLER_SOCKET_OPTIONS = ['AM4','AM5','LGA1200','LGA1700','LGA1851'];

// 风扇尺寸（单选可取消，可选）
const FAN_SIZE_OPTIONS = ['80','90','120','130','140'];
// 风扇厚度（单选可取消，可选）
const FAN_THICKNESS_OPTIONS = ['25','20','15','28'];
// 风扇灯效（单选可取消，可选）
const FAN_LIGHT_OPTIONS = ['无光','单光','RGB','ARGB'];
const FAN_STORAGE_KEY = 'diy_fan_parts';

// 机箱形态（单选可取消，可选）
const CASE_SHAPE_OPTIONS = ['ITX','M-ATX','ATX','E-ATX','其他'];
// 机箱版型支持（单选可取消，可选）
const CASE_BOARD_OPTIONS = ['ITX','M-ATX','ATX','E-ATX'];
// 机箱PCIE挡板（单选可取消，可选）
const CASE_PCIE_OPTIONS = ['1','2','3','4','5','6','7','8','9'];
// 机箱2.5寸硬盘位（自主输入）
// 机箱3.5寸硬盘位（自主输入）
// 机箱冷排支持尺寸（单选可取消，可选）
const CASE_RAD_OPTIONS = ['120','240','360','480'];
const CASE_STORAGE_KEY = 'diy_case_parts';

// 配件类型（单选可取消，可选）
const ACC_TYPE_OPTIONS = ['散热配件','线材','转接卡','RGB灯条','支架','其他'];
const ACC_STORAGE_KEY = 'diy_acc_parts';

const app = createApp({
  setup(){
    // 导出/下载完成：右上角轻提示（文件名 + 一键打开文件夹），不再弹第二个框
    if (window.__dl) {
      window.__dl.onDone((info) => {
        if (!info || !info.name) return;
        const openBtn = (window.Vue && window.Vue.h)
          ? window.Vue.h('a', {
              style: 'margin-left:8px;color:#409eff;font-weight:600;cursor:pointer;text-decoration:underline;',
              onClick: () => { if (window.__dl) window.__dl.open(info.path); }
            }, '打开文件夹')
          : null;
        if (openBtn) {
          ElementPlus.ElMessage({
            type: 'success',
            duration: 6000,
            message: window.Vue.h('span', null, ['已导出：' + info.name, openBtn])
          });
        } else {
          ElementPlus.ElMessage.success('已导出：' + info.name);
        }
      });
    }
    /* ---------- 页面/分类导航 ---------- */
    const activePage = ref('input');
    // 区域剥离：剥离窗口通过 URL 参数 ?detach=xxx 进入，只显示对应卡片
    const detachKey = new URLSearchParams(location.search).get('detach');
    const isDetachWindow = !!detachKey;
    if (isDetachWindow) {
      document.body.classList.add('detach', 'detach-' + detachKey);
      activePage.value = 'diy';   // 剥离窗口一律停留在 DIY 页面
    }
    const activeCategory = ref('cpu');
    // 配件入库列表分页（统一管理各分类，切换分类时重置页码）
    const inputPageSize = ref(50);
    const inputCurrentPage = reactive({ cpu:1, gpu:1, mb:1, ram:1, ssd:1, psu:1, cooler:1, fan:1, case:1, acc:1 });
    watch(activeCategory, () => { inputCurrentPage[activeCategory.value] = 1; });
    // 分页跳转：页码输入 + 跳转按钮（替代 EP 自带 jumper，回车或点击按钮均可跳转）
    const goPageInput = ref('');
    const jumpInputPage = (key) => {
      const n = parseInt(goPageInput.value, 10);
      if (!n || n < 1) return;
      const listMap = {
        cpu: filteredList, gpu: gpuFilteredList, mb: mbFilteredList, ram: ramFilteredList,
        ssd: ssdFilteredList, psu: psuFilteredList, cooler: coolerFilteredList, fan: fanFilteredList,
        case: caseFilteredList, acc: accFilteredList
      };
      const total = Math.max(1, Math.ceil((listMap[key]?.value?.length || 0) / inputPageSize.value));
      inputCurrentPage[key] = Math.min(n, total);
      goPageInput.value = '';
    };
    const goLibPageInput = ref('');
    const jumpLibPage = () => {
      const n = parseInt(goLibPageInput.value, 10);
      if (!n || n < 1) return;
      const total = Math.max(1, Math.ceil((libList?.value?.length || 0) / libPageSize.value));
      libCurrentPage.value = Math.min(n, total);
      goLibPageInput.value = '';
    };
    const categories = [
      { key:'cpu',     label:'CPU' },
      { key:'gpu',     label:'显卡' },
      { key:'mb',      label:'主板' },
      { key:'ram',     label:'内存' },
      { key:'ssd',     label:'硬盘' },
      { key:'psu',     label:'电源' },
      { key:'case',    label:'机箱' },
      { key:'cooler',  label:'散热' },
      { key:'fan',     label:'风扇' },
      { key:'acc',     label:'配件' }
    ];
    const currentCategoryLabel = computed(() => {
      const c = categories.find(x => x.key===activeCategory.value);
      return c ? c.label : '';
    });

    /* ---------- 裸标模式：开启后跳过必要分类，直接录入（分类字段留空） ---------- */
    const bareMode = reactive({});
    const detailShow = reactive({});
    const clearDetail = (obj) => { Object.keys(obj).forEach(k => obj[k] = ''); };

    // 各分类详情字段标签映射（用于详情弹窗展示和编辑弹窗渲染）
    const SPECS_LABELS = {
      cpu: [
        { key:'tdp', label:'热设计功耗(TDP)' }, { key:'maxTemp', label:'最高温度' },
        { key:'baseClock', label:'CPU主频' }, { key:'boostClock', label:'加速频率' },
        { key:'cores', label:'核心数量' }, { key:'threads', label:'线程数量' },
        { key:'l1Cache', label:'一级缓存' }, { key:'l2Cache', label:'二级缓存' },
        { key:'l3Cache', label:'三级缓存' }, { key:'maxMemory', label:'支持最大内存' },
        { key:'memoryType', label:'内存类型' }, { key:'memoryChannels', label:'最大内存通道数' },
        { key:'igpu', label:'集成显卡' }
      ],
      gpu: [
        { key:'coreClock', label:'核心频率' }, { key:'cudaCores', label:'CUDA核心' },
        { key:'memClock', label:'显存频率' }, { key:'memType', label:'显存类型' },
        { key:'memBus', label:'显存位宽' }, { key:'power', label:'功耗' },
        { key:'size', label:'产品尺寸' }, { key:'cooling', label:'散热设计' },
        { key:'lighting', label:'灯效' }, { key:'busInterface', label:'数据接口' },
        { key:'outputs', label:'输出接口' }, { key:'dualBios', label:'双BIOS切换' }
      ],
      mb: [
        { key:'audioChip', label:'音频芯片' }, { key:'lanChip', label:'网卡芯片' },
        { key:'cpuSupport', label:'CPU支持' }, { key:'memType', label:'内存类型' },
        { key:'maxMemCapacity', label:'最大内存容量' }, { key:'maxMemFreq', label:'内存最大频率' },
        { key:'pcieMax', label:'PCI-E上限' }, { key:'storagePorts', label:'存储接口' },
        { key:'usbMax', label:'USB上限' }, { key:'psuPorts', label:'电源接口' },
        { key:'powerPhase', label:'供电' }, { key:'dimensions', label:'外形尺寸' },
        { key:'maxNetworkSpeed', label:'最大网络速度' }, { key:'wifi', label:'板载Wi-Fi' },
        { key:'lighting', label:'灯效' }, { key:'pcieSlots', label:'PCI-E插槽' }
      ],
      ram: [
        { key:'cooling', label:'散热' }, { key:'lighting', label:'灯效' },
        { key:'voltage', label:'工作电压' }, { key:'oc', label:'超频' }
      ],
      ssd: [
        { key:'size', label:'硬盘尺寸' }, { key:'flashType', label:'闪存架构' },
        { key:'cache', label:'缓存' }, { key:'readSpeed', label:'读取速度' },
        { key:'writeSpeed', label:'写入速度' }, { key:'randRead', label:'4K随机读' },
        { key:'randWrite', label:'4K随机写' }, { key:'workTemp', label:'工作温度' },
        { key:'storageTemp', label:'存储温度' }
      ],
      psu: [
        { key:'size', label:'电源尺寸' }, { key:'cpuConnector', label:'CPU12V 供电' },
        { key:'hpwr16', label:'12VHPWR 16pin接口' }, { key:'hdConnector', label:'SATA 接口数量' },
        { key:'pcie62', label:'8(6+2)PCIE接口' }, { key:'pfc', label:'PFC' },
        { key:'intelSpec', label:'INTEL规范' }, { key:'peripheralConnector', label:'供电接口(大4pin)' },
        { key:'output12V', label:'12V输出电流' }, { key:'lighting', label:'灯效' }
      ],
      cooler: [
        { group:'风冷', items: [
          { key:'airSize', label:'产品尺寸' }, { key:'airFanQty', label:'风扇数量' },
          { key:'airFanSize', label:'风扇尺寸' }, { key:'airRpm', label:'转速描述' },
          { key:'airAirflow', label:'最大风量' }, { key:'airPressure', label:'风压' },
          { key:'airNoise', label:'噪音' }, { key:'airHeatPipes', label:'热管数量' },
          { key:'airLighting', label:'灯效' }
        ]},
        { group:'水冷', items: [
          { key:'waterLighting', label:'灯效' }, { key:'waterSize', label:'产品尺寸' },
          { key:'waterRpm', label:'转速描述' }, { key:'waterAirflow', label:'最大风量' },
          { key:'waterPressure', label:'风压' }, { key:'waterNoise', label:'噪音' },
          { key:'waterHeadSize', label:'冷头尺寸' }, { key:'waterPumpRpm', label:'水泵转速' }
        ]}
      ],
      fan: [
        { key:'lighting', label:'灯效' }, { key:'power', label:'电源参数' },
        { key:'size', label:'风扇尺寸' }, { key:'blades', label:'扇叶数量' },
        { key:'bearing', label:'轴承类型' }, { key:'rpm', label:'转速描述' },
        { key:'airflow', label:'最大风量' }, { key:'pressure', label:'风压' },
        { key:'noise', label:'噪音' }
      ],
      case: [
        { key:'psuCompat', label:'电源兼容' }, { key:'lighting', label:'灯效' },
        { key:'usbPorts', label:'USB接口' }, { key:'audioPorts', label:'音频接口' },
        { key:'frontFan', label:'前置' }, { key:'rearFan', label:'后置' },
        { key:'sideFan', label:'侧部' }, { key:'backFan', label:'背部' },
        { key:'bottomFan', label:'底部' }, { key:'size', label:'产品尺寸' }
      ]
    };

    // 将 specs 对象 + 标签映射 → 扁平化的 [{label, value}] 列表（用于详情弹窗展示，只显示有值的字段）
    const buildSpecList = (specs, cat) => {
      if(!specs) return [];
      const labels = SPECS_LABELS[cat]; if(!labels) return [];
      const result = [];
      labels.forEach(item => {
        if(item.group){
          const sub = item.items.filter(i => specs[i.key]).map(i => ({ label:i.label, value:specs[i.key] }));
          if(sub.length) result.push({ group:item.group, items:sub });
        } else if(specs[item.key]){
          result.push({ label:item.label, value:specs[item.key] });
        }
      });
      return result;
    };

    // 构建型号详情标签（带字段标称，如「品牌：AMD」「产品定位：RX 5000 系列」；次要字段置灰）
    const buildDetailTags = (catKey, row) => {
      const t = (lbl, v, gray) => (v !== undefined && v !== null && String(v).length) ? ({ label: lbl + '：' + (Array.isArray(v) ? v.join('、') : v), gray }) : null;
      switch(catKey){
        case 'cpu':    return [t('品牌', row.brand), t('产品定位', row.series), t('代数', row.gen), t('后缀(型号)', row.suffix, true)].filter(Boolean);
        case 'gpu':    return [t('品牌', row.brand), t('产品定位', row.series), t('型号', row.model), t('显存', row.vram, true), t('供电接口', row.power, true)].filter(Boolean);
        case 'mb':     return [t('平台', row.platform), t('接口', row.socket), t('芯片组', row.chipset), t('版型', row.size, true), t('内存类型', row.memType, true), t('内存数量', row.ramCount ? row.ramCount + '条' : '', true), t('供电', row.powerLevel, true)].filter(Boolean);
        case 'ram':    return [t('内存代数', row.ddr), t('频率', row.speed ? row.speed + ' MT/s' : ''), t('时序', row.cl), t('品牌', row.vendor, true), t('容量', row.capacity, true)].filter(Boolean);
        case 'ssd':    return [t('种类', row.type), t('型号', row.model), t('协议', row.protocol), t('代数', row.gen), t('转速', row.rpm, true), t('容量', row.capacity, true), t('品牌', row.vendor, true)].filter(Boolean);
        case 'psu':    return [t('额定功率', row.watt ? row.watt + 'W' : ''), t('尺寸', row.size), ...(row.vgaPower && row.vgaPower.length ? [t('显卡供电', row.vgaPower.join('、'), true)] : []), t('效率', row.efficiency, true), t('线材', row.cable, true)].filter(Boolean);
        case 'cooler': return [t('类型', row.type), t('子类型', row.subType), t('塔式', row.tower, true), t('水冷类型', row.waterType, true), ...(row.sockets && row.sockets.length ? [t('扣具', row.sockets.join('、'), true)] : [])].filter(Boolean);
        case 'fan':    return [t('尺寸', row.size ? row.size + 'mm' : ''), t('厚度', row.thickness ? row.thickness + 'mm' : '', true), t('灯效', row.light, true)].filter(Boolean);
        case 'case':   return [t('形态', row.shape), t('版型', row.board, true), t('PCIE挡板', row.pcie, true), ...(row.radSize && row.radSize.length ? [t('冷排支持', row.radSize.join('、'), true)] : [])].filter(Boolean);
        default:       return [];
      }
    };

    // 自填框字段（机箱：风冷限高/显卡长宽高/2.5寸与3.5寸位/电源兼容等，均为分类表单里用户手填的输入框），
    // 详情卡片中以整行形式显示在规格参数之前、标称用蓝色
    const buildFreeRows = (catKey, row) => {
      if(catKey !== 'case') return [];
      const pairs = [
        ['风冷限高', row.coolerHeight],
        ['显卡长', row.gpuLen],
        ['显卡宽', row.gpuWid],
        ['显卡高', row.gpuHig],
        ['2.5寸位', row.ss25],
        ['3.5寸位', row.hd35],
        ['电源兼容', row.psuSize]
      ];
      return pairs.filter(p => p[1] !== undefined && p[1] !== null && String(p[1]).length).map(p => ({ label: p[0], value: p[1] }));
    };

    // 注意：el-switch 的 v-model 已自动切换状态，这里仅处理开启时重置筛选状态
    const toggleBare = (key) => {
      if(!bareMode[key]) return; // 关闭时不做清理
      // 开启裸标时重置该硬件分类筛选状态
      switch(key){
        case 'cpu': form.brand=ALL; form.series=ALL; form.gen=ALL; form.suffixFilter=''; break;
        case 'gpu': gpuForm.brand=ALL; gpuForm.series=ALL; gpuForm.model=ALL; gpuForm.vram=''; gpuForm.power=''; break;
        case 'mb': mbForm.platform=ALL; mbForm.socket=ALL; mbForm.chipset=ALL; mbForm.size=''; mbForm.memType=''; mbForm.ramCount=''; mbForm.powerLevel=''; break;
        case 'ram': ramForm.ddr=ALL; ramForm.speed=ALL; ramForm.cl=ALL; ramForm.vendor=''; ramForm.capacity=''; break;
        case 'ssd': ssdForm.type=ALL; ssdForm.model=ALL; ssdForm.protocol=ALL; ssdForm.gen=ALL; ssdForm.rpm=''; ssdForm.capacity=''; ssdForm.vendor=''; break;
        case 'psu': psuForm.watt=''; psuForm.size=''; psuForm.vgaPower=[]; psuForm.efficiency=''; psuForm.cable=''; break;
        case 'cooler': coolerForm.type=ALL; coolerForm.subType=ALL; coolerForm.tower=ALL; coolerForm.waterType=ALL; coolerForm.sockets=[]; break;
        case 'fan': fanForm.size=''; fanForm.thickness=''; fanForm.light=''; break;
        case 'case': caseForm.shape=''; caseForm.board=''; caseForm.pcie=''; caseForm.radSize=[]; caseForm.psuSize=''; break;
      }
    };


    /* ---------- 基础状态 ---------- */
    const ALL = '全部';
    const brands = [ALL, 'AMD', 'Intel'];
    const form = reactive({ brand:ALL, series:ALL, gen:ALL, suffixFilter:'' });
    const input = reactive({ name:'', detail:'' });
    const cpuDetail = reactive({ tdp:'', maxTemp:'', baseClock:'', boostClock:'', cores:'', threads:'', l1Cache:'', l2Cache:'', l3Cache:'', maxMemory:'', memoryType:'', memoryChannels:'', igpu:'' });
    const parts = ref([]);

    /* ---------- 本地存储（v20260916：改走 dataService 双写 IndexedDB+localStorage）---------- */
    // 老数据后缀名迁移（X/G/XT/K/KS → 新命名）
    const SUFFIX_MIGRATE = { 'X':'X（XT）', 'G':'G（GE）', 'XT':'X（XT）', 'K':'K（KS）', 'KS':'K（KS）' };
    const load = async () => {
      try{
        const arr = await dataService.loadCat('cpu') || [];
        parts.value = arr.map(p => ({
          ...p,
          suffix: SUFFIX_MIGRATE[p.suffix] || p.suffix || '无',
          offline: !!p.offline
        }));
      }catch{ parts.value = []; }
    };
    const save = () => { dataService.saveCat('cpu', parts.value); };

    /* ---------- 辅助：后缀选项计算（主表单/编辑弹窗共用逻辑，参数化调用） ---------- */
    // 统一规则：所有后缀按钮均可选，不再按分类禁用
    const computeSuffixOptions = (params) => {
      if(!params.brand || params.brand===ALL) return [];
      return (SUFFIX_MAP[params.brand]||[]).map(label => ({ label, disabled:false }));
    };

    /* ---------- 主表单 computed ---------- */
    const isUltra = computed(() => form.brand==='Intel' && /^Ultra/.test(form.series));
    const hasGen = computed(() => form.brand!==ALL && form.series!==ALL && !isUltra.value);

    const availableSeries = computed(() =>
      form.brand!==ALL ? [ALL, ...(SERIES_MAP[form.brand]||[])] : []
    );

    const availableGen = computed(() => {
      if(!hasGen.value) return [];
      const config = form.brand==='AMD' ? AMD_SERIES_CONFIG : INTEL_SERIES_CONFIG;
      const cfg = config[form.series];
      return [ALL, ...(cfg ? cfg.gen : [])];
    });

    const suffixOptions = computed(() => computeSuffixOptions({
      brand: form.brand,
      series: form.series,
      gen: form.gen,
      isUltra: isUltra.value
    }));

    const canInput = computed(() =>
      !!bareMode.cpu || (form.brand!==ALL && form.series!==ALL && (isUltra.value || form.gen!==ALL))
    );

    /* ---------- 列表过滤 ---------- */
    const categoryList = computed(() => {
      let list = parts.value;
      if(form.brand!==ALL) list = list.filter(p => p.brand===form.brand);
      if(form.series!==ALL) list = list.filter(p => p.series===form.series);
      if(form.gen!==ALL) list = list.filter(p => p.gen===form.gen);
      return list;
    });
    const filteredList = computed(() =>
      form.suffixFilter ? categoryList.value.filter(p => p.suffix===form.suffixFilter) : categoryList.value
    );

    /* ---------- 级联重置 ---------- */
    const onBrandChange = () => {
      form.series = ALL; form.gen = ALL; form.suffixFilter = '';
    };
    const onSeriesChange = () => {
      form.gen = ALL; form.suffixFilter = '';
    };
    const onGenChange = () => {
      form.suffixFilter = '';
    };

    /* ---------- 后缀交互：点击已选中则取消 ---------- */
    const toggleSuffix = (opt, e) => {
      if(opt.disabled) return;
      if(form.suffixFilter === opt.label){
        form.suffixFilter = '';
        e.preventDefault();
      }
    };

    // 兜底：后缀选项变化时，若当前选中已被禁用则清空
    watch(suffixOptions, (opts) => {
      if(form.suffixFilter){
        const valid = opts.find(o => o.label===form.suffixFilter && !o.disabled);
        if(!valid) form.suffixFilter = '';
      }
    });

    /* ---------- 增删 ---------- */
    const addPart = async () => {
      if(!input.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.cpu){
        if(form.brand===ALL){ ElementPlus.ElMessage.warning('请先选择品牌'); return; }
        if(form.series===ALL){ ElementPlus.ElMessage.warning('请先选择定位系列'); return; }
        if(!isUltra.value && form.gen===ALL){ ElementPlus.ElMessage.warning('请先选择世代分组'); return; }
        if(!form.suffixFilter){ ElementPlus.ElMessage.warning('请先选择后缀（型号）'); return; }
      }
      parts.value.push({
        id: Date.now(),
        brand: bareMode.cpu ? '' : form.brand,
        series: bareMode.cpu ? '' : form.series,
        gen: bareMode.cpu ? '' : (isUltra.value ? '' : form.gen),
        name: input.name.trim(),
        suffix: bareMode.cpu ? '' : form.suffixFilter,
        detail: input.detail.trim(),
        specs: { ...cpuDetail },
        imgIds: (input.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await save();
      input.name = ''; input.detail = '';
      input.imgIds = [];
      clearDetail(cpuDetail);
      ElementPlus.ElMessage.success('已添加');
    };

    const removePart = (id) => {
      const part = parts.value.find(p => p.id===id);
      if(!part) return;
      const tip = `确定删除该型号吗？\n型号：${part.name}`;
      ElementPlus.ElMessageBox.confirm(tip, '提示', { type:'warning', lockScroll:false })
        .then(async () => {
          parts.value = parts.value.filter(p => p.id!==id);
          await save();
          ElementPlus.ElMessage.success('已删除');
        })
        .catch(() => {});
    };
    // 下架确认弹窗（上架无需确认）
    const confirmAndToggleOffline = async (p, saveFn) => {
      if(!p) return;
      if(!p.offline){
        ElementPlus.ElMessageBox.confirm(`确定要下架「${p.name}」吗？下架后将不在DIY选配中显示。`, '确认下架', {
          confirmButtonText:'确定', cancelButtonText:'取消', type:'warning', lockScroll:false
        }).then(async ()=>{
          p.offline = true; await saveFn();
          ElementPlus.ElMessage.success('已下架');
        }).catch(()=>{});
      } else {
        p.offline = false; await saveFn();
        ElementPlus.ElMessage.success('已上架');
      }
    };
    const toggleOfflinePart = (id) => {
      confirmAndToggleOffline(parts.value.find(p => p.id===id), save);
    };

    /* ---------- 详情查看弹窗（CPU/显卡共用，通过 tags 数组渲染分类定位） ---------- */
    // row / catKey：仅当从「数据库管理」打开时才有值，供弹窗底部图片区使用
    const detailDialog = reactive({ visible:false, data:{}, row:null, catKey:'' });
    const showDetail = (row) => {
      detailDialog.data = {
        name: row.name,        detail: row.detail,
        tags: buildDetailTags('cpu', row),
        freeRows: buildFreeRows('cpu', row),
        specList: buildSpecList(row.specs, 'cpu')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 编辑弹窗 ---------- */
    const editDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });

    /* ---------- 编辑弹窗：打开时记快照，退出时对比是否被改过 ---------- */
    // 快照只包含表单数据/规格/裸标开关；图片是上传即入库的（退出也撤不回），不参与脏检查
    const editSnapshots = new WeakMap();
    const snapshotOfEdit = (d) => JSON.stringify({ data: d.data || {}, specs: d.specs || {}, bareMode: !!d.bareMode });
    const markEditOpened = (d) => { editSnapshots.set(d, snapshotOfEdit(d)); d.visible = true; };
    const isEditDirty = (d) => {
      const snap = editSnapshots.get(d);
      return !!snap && snap !== snapshotOfEdit(d);
    };
    // 未保存就退出 → 弹窗三选一：保存 / 不保存 / 继续编辑（点弹窗外、ESC 视为继续编辑）
    const guardEditClose = (d, saveFn) => {
      if (!isEditDirty(d)) { d.visible = false; return; }
      ElementPlus.ElMessageBox.confirm('当前有未保存的修改，是否保存？', '未保存的修改', {
        distinguishCancelAndClose: true,
        confirmButtonText: '保存',
        cancelButtonText: '不保存',
        type: 'warning',
        lockScroll: false,
        closeOnClickModal: false
      }).then(async () => {
        await saveFn(); // 保存成功时内部会自己关窗；校验不通过则保持打开继续编辑
      }).catch((action) => {
        if (action === 'cancel') d.visible = false; // 不保存：丢弃本次修改
      });
    };

    const editIsUltra = computed(() =>
      editDialog.data.brand==='Intel' && /^Ultra/.test(editDialog.data.series)
    );
    const editHasGen = computed(() =>
      editDialog.data.brand && editDialog.data.series && !editIsUltra.value
    );
    const editSeriesList = computed(() =>
      editDialog.data.brand ? (SERIES_MAP[editDialog.data.brand]||[]) : []
    );
    const editGenList = computed(() => {
      if(!editHasGen.value) return [];
      const config = editDialog.data.brand==='AMD' ? AMD_SERIES_CONFIG : INTEL_SERIES_CONFIG;
      const cfg = config[editDialog.data.series];
      return cfg ? cfg.gen : [];
    });
    const editSuffixOptions = computed(() => computeSuffixOptions({
      brand: editDialog.data.brand,
      series: editDialog.data.series,
      gen: editDialog.data.gen,
      isUltra: editIsUltra.value
    }));

    // 编辑弹窗级联重置
    const onEditBrandChange = () => { editDialog.data.series=''; editDialog.data.gen=''; editDialog.data.suffix=''; };
    const onEditSeriesChange = () => { editDialog.data.gen=''; editDialog.data.suffix=''; };
    const onEditGenChange = () => { editDialog.data.suffix=''; };

    const editPart = (row) => {
      editDialog.row = row;
      editDialog.data = reactive({
        brand: row.brand,
        series: row.series,
        gen: row.gen || '',
        suffix: row.suffix,
        name: row.name,        detail: row.detail
      });
      editDialog.specs = { ...(row.specs || {}) };
      editDialog.bareMode = isBarePart(row, 'cpu');
      markEditOpened(editDialog);
    };

    const saveEdit = async () => {
      if(!editDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      if(!editDialog.bareMode && !editDialog.data.suffix){ ElementPlus.ElMessage.warning('请选择后缀（型号）'); return; }
      const row = editDialog.row;
      // 裸标模式保存时分类字段清空，与配件入库裸标保存一致
      row.brand = editDialog.bareMode ? '' : editDialog.data.brand;
      row.series = editDialog.bareMode ? '' : editDialog.data.series;
      row.gen = editDialog.bareMode ? '' : (editIsUltra.value ? '' : editDialog.data.gen);
      row.suffix = editDialog.bareMode ? '' : editDialog.data.suffix;
      row.name = editDialog.data.name.trim();
      row.detail = editDialog.data.detail.trim();
      row.specs = { ...editDialog.specs };
      await save();
      editDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };

    /* ---------- 初始化 ---------- */
    /* ---------- 显卡入库逻辑（三级：品牌→产品定位→型号 + 显存选择器） ---------- */
    const gpuForm = reactive({ brand:ALL, series:ALL, model:ALL, vram:'', power:'' });
    const gpuInput = reactive({ name:'', detail:'' });
    const gpuDetail = reactive({ coreClock:'', cudaCores:'', memClock:'', memType:'', memBus:'', power:'', size:'', cooling:'', lighting:'', busInterface:'', outputs:'', dualBios:'' });
    const gpuParts = ref([]);
    const gpuBrands = [ALL, ...GPU_BRANDS];
    const gpuVramOptions = GPU_VRAM_OPTIONS;
    const gpuPowerOptions = GPU_POWER_OPTIONS;

    const gpuLoad = async () => {
      try{
        const arr = await dataService.loadCat('gpu') || [];
        gpuParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }
      catch{ gpuParts.value = []; }
    };
    const gpuSave = () => { dataService.saveCat('gpu', gpuParts.value); };

    const gpuAvailableSeries = computed(() =>
      gpuForm.brand!==ALL ? [ALL, ...(GPU_SERIES_MAP[gpuForm.brand]||[])] : []
    );
    const gpuAvailableModels = computed(() =>
      gpuForm.series!==ALL ? [ALL, ...(GPU_MODEL_MAP[gpuForm.series]||[])] : []
    );
    const gpuCanInput = computed(() =>
      !!bareMode.gpu || (gpuForm.brand!==ALL && gpuForm.series!==ALL && gpuForm.model!==ALL)
    );
    const gpuFilteredList = computed(() => {
      let list = gpuParts.value;
      if(gpuForm.brand!==ALL) list = list.filter(p => p.brand===gpuForm.brand);
      if(gpuForm.series!==ALL) list = list.filter(p => p.series===gpuForm.series);
      if(gpuForm.model!==ALL) list = list.filter(p => p.model===gpuForm.model);
      if(gpuForm.vram) list = list.filter(p => p.vram===gpuForm.vram);
      if(gpuForm.power) list = list.filter(p => p.power===gpuForm.power);
      return list;
    });

    const onGpuBrandChange = () => {
      gpuForm.series = ALL; gpuForm.model = ALL; gpuForm.vram = ''; gpuForm.power = '';
    };
    const onGpuSeriesChange = () => {
      gpuForm.model = ALL; gpuForm.vram = ''; gpuForm.power = '';
    };
    const onGpuModelChange = () => {
      gpuForm.vram = ''; gpuForm.power = '';
    };
    // 显存选择器：点击已选中则取消（同 CPU 后缀交互）
    const toggleGpuVram = (val, e) => {
      if(gpuForm.vram === val){
        gpuForm.vram = '';
        e.preventDefault();
      }
    };
    // 供电接口选择器：点击已选中则取消
    const toggleGpuPower = (val, e) => {
      if(gpuForm.power === val){
        gpuForm.power = '';
        e.preventDefault();
      }
    };
    const addGpuPart = async () => {
      if(!gpuInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.gpu){
        if(gpuForm.brand===ALL){ ElementPlus.ElMessage.warning('请先选择品牌'); return; }
        if(gpuForm.series===ALL){ ElementPlus.ElMessage.warning('请先选择定位系列'); return; }
        if(gpuForm.model===ALL){ ElementPlus.ElMessage.warning('请先选择型号'); return; }
        if(!gpuForm.vram){ ElementPlus.ElMessage.warning('请先选择显存大小'); return; }
        if(!gpuForm.power){ ElementPlus.ElMessage.warning('请先选择供电接口类型'); return; }
      }
      gpuParts.value.push({
        id: Date.now(),
        brand: bareMode.gpu ? '' : gpuForm.brand,
        series: bareMode.gpu ? '' : gpuForm.series,
        model: bareMode.gpu ? '' : gpuForm.model,
        vram: bareMode.gpu ? '' : gpuForm.vram,
        power: bareMode.gpu ? '' : gpuForm.power,
        name: gpuInput.name.trim(),
        detail: gpuInput.detail.trim(),
        specs: { ...gpuDetail },
        imgIds: (gpuInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await gpuSave();
      gpuInput.name=''; gpuInput.detail='';
      gpuInput.imgIds = [];
      clearDetail(gpuDetail);
      ElementPlus.ElMessage.success('已添加');
    };
    const removeGpuPart = (id) => {
      const part = gpuParts.value.find(p => p.id===id);
      if(!part) return;
      const tip = `确定删除该型号吗？\n型号：${part.name}`;
      ElementPlus.ElMessageBox.confirm(tip, '提示', { type:'warning', lockScroll:false })
        .then(async () => {
          gpuParts.value = gpuParts.value.filter(p => p.id!==id);
          await gpuSave();
          ElementPlus.ElMessage.success('已删除');
        }).catch(() => {});
    };
    const toggleOfflineGpuPart = (id) => {
      confirmAndToggleOffline(gpuParts.value.find(p => p.id===id), gpuSave);
    };
    // 显卡编辑弹窗
    const gpuEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });
    const gpuEditSeriesList = computed(() =>
      gpuEditDialog.data.brand ? (GPU_SERIES_MAP[gpuEditDialog.data.brand]||[]) : []
    );
    const gpuEditModelList = computed(() =>
      gpuEditDialog.data.series ? (GPU_MODEL_MAP[gpuEditDialog.data.series]||[]) : []
    );
    const onGpuEditBrandChange = () => { gpuEditDialog.data.series=''; gpuEditDialog.data.model=''; gpuEditDialog.data.vram=''; gpuEditDialog.data.power=''; };
    const onGpuEditSeriesChange = () => { gpuEditDialog.data.model=''; gpuEditDialog.data.vram=''; gpuEditDialog.data.power=''; };
    // 显卡编辑弹窗：单选可取消
    const toggleGpuEditVram = (val, e) => {
      if(gpuEditDialog.data.vram === val){ gpuEditDialog.data.vram = ''; e.preventDefault(); }
    };
    const toggleGpuEditPower = (val, e) => {
      if(gpuEditDialog.data.power === val){ gpuEditDialog.data.power = ''; e.preventDefault(); }
    };
    const editGpuPart = (row) => {
      gpuEditDialog.row = row;
      gpuEditDialog.data = reactive({
        brand: row.brand, series: row.series, model: row.model,
        vram: row.vram || '', power: row.power || '',
        name: row.name, detail: row.detail
      });
      gpuEditDialog.specs = { ...(row.specs || {}) };
      gpuEditDialog.bareMode = isBarePart(row, 'gpu');
      markEditOpened(gpuEditDialog);
    };
    const saveGpuEdit = async () => {
      if(!gpuEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      if(!gpuEditDialog.bareMode && !gpuEditDialog.data.model){ ElementPlus.ElMessage.warning('请选择型号'); return; }
      if(!gpuEditDialog.bareMode && !gpuEditDialog.data.vram){ ElementPlus.ElMessage.warning('请选择显存大小'); return; }
      if(!gpuEditDialog.bareMode && !gpuEditDialog.data.power){ ElementPlus.ElMessage.warning('请选择供电接口类型'); return; }
      const row = gpuEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.brand = gpuEditDialog.bareMode ? '' : gpuEditDialog.data.brand;
      row.series = gpuEditDialog.bareMode ? '' : gpuEditDialog.data.series;
      row.model = gpuEditDialog.bareMode ? '' : gpuEditDialog.data.model;
      row.vram = gpuEditDialog.bareMode ? '' : gpuEditDialog.data.vram;
      row.power = gpuEditDialog.bareMode ? '' : gpuEditDialog.data.power;
      row.name = gpuEditDialog.data.name.trim();
      row.detail = gpuEditDialog.data.detail.trim();
      row.specs = { ...gpuEditDialog.specs };
      await gpuSave();
      gpuEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };
    // 显卡详情弹窗（复用 detailDialog，型号/显存/供电接口均作为标签展示）
    const showGpuDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('gpu', row),
        freeRows: buildFreeRows('gpu', row),
        specList: buildSpecList(row.specs, 'gpu')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 主板入库逻辑（三级：平台→插槽→芯片组 + 版型/内存接口/内存接口数量/供电选择器） ---------- */
    const mbForm = reactive({ platform:ALL, socket:ALL, chipset:ALL, size:'', memType:'', ramCount:'', powerLevel:'' });
    const mbInput = reactive({ name:'', detail:'' });
    const mbDetail = reactive({ audioChip:'', lanChip:'', cpuSupport:'', memType:'', maxMemCapacity:'', maxMemFreq:'', pcieMax:'', storagePorts:'', usbMax:'', psuPorts:'', powerPhase:'', dimensions:'', maxNetworkSpeed:'', wifi:'', lighting:'', pcieSlots:'' });
    const mbParts = ref([]);
    const mbPlatforms = [ALL, ...MB_PLATFORMS];
    const mbSizeOptions = MB_SIZE_OPTIONS;
    const mbMemTypeOptions = MB_MEM_TYPE_OPTIONS;
    const mbRamOptions = MB_RAM_OPTIONS;
    const mbPowerLevels = MB_POWER_LEVELS;

    const mbLoad = async () => {
      try{
        const arr = await dataService.loadCat('mb') || [];
        mbParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }
      catch{ mbParts.value = []; }
    };
    const mbSave = () => { dataService.saveCat('mb', mbParts.value); };

    const mbAvailableSockets = computed(() =>
      mbForm.platform!==ALL ? [ALL, ...(MB_SOCKET_MAP[mbForm.platform]||[])] : []
    );
    const mbAvailableChipsets = computed(() =>
      mbForm.socket!==ALL ? [ALL, ...(MB_CHIPSET_MAP[mbForm.socket]||[])] : []
    );
    const mbCanInput = computed(() =>
      !!bareMode.mb || (mbForm.platform!==ALL && mbForm.socket!==ALL && mbForm.chipset!==ALL)
    );
    const mbFilteredList = computed(() => {
      let list = mbParts.value;
      if(mbForm.platform!==ALL) list = list.filter(p => p.platform===mbForm.platform);
      if(mbForm.socket!==ALL) list = list.filter(p => p.socket===mbForm.socket);
      if(mbForm.chipset!==ALL) list = list.filter(p => p.chipset===mbForm.chipset);
      if(mbForm.size) list = list.filter(p => p.size===mbForm.size);
      if(mbForm.memType) list = list.filter(p => p.memType===mbForm.memType);
      if(mbForm.ramCount) list = list.filter(p => p.ramCount===mbForm.ramCount);
      if(mbForm.powerLevel) list = list.filter(p => p.powerLevel===mbForm.powerLevel);
      return list;
    });

    const onMbPlatformChange = () => {
      mbForm.socket = ALL; mbForm.chipset = ALL; mbForm.size = ''; mbForm.memType = ''; mbForm.ramCount = ''; mbForm.powerLevel = '';
    };
    const onMbSocketChange = () => {
      mbForm.chipset = ALL; mbForm.size = ''; mbForm.memType = ''; mbForm.ramCount = ''; mbForm.powerLevel = '';
    };
    const onMbChipsetChange = () => {
      mbForm.size = ''; mbForm.memType = ''; mbForm.ramCount = ''; mbForm.powerLevel = '';
    };
    // 单选可取消：版型 / 内存接口 / 内存接口数量 / 供电
    const toggleMbSize = (val, e) => {
      if(mbForm.size === val){ mbForm.size = ''; e.preventDefault(); }
    };
    const toggleMbMemType = (val, e) => {
      if(mbForm.memType === val){ mbForm.memType = ''; e.preventDefault(); }
    };
    const toggleMbRam = (val, e) => {
      if(mbForm.ramCount === val){ mbForm.ramCount = ''; e.preventDefault(); }
    };
    const toggleMbPower = (val, e) => {
      if(mbForm.powerLevel === val){ mbForm.powerLevel = ''; e.preventDefault(); }
    };
    const addMbPart = async () => {
      if(!mbInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.mb){
        if(mbForm.platform===ALL){ ElementPlus.ElMessage.warning('请先选择平台'); return; }
        if(mbForm.socket===ALL){ ElementPlus.ElMessage.warning('请先选择CPU插槽'); return; }
        if(mbForm.chipset===ALL){ ElementPlus.ElMessage.warning('请先选择芯片组'); return; }
        if(!mbForm.size){ ElementPlus.ElMessage.warning('请先选择版型'); return; }
        if(mbForm.socket==='LGA1700' && !mbForm.memType){ ElementPlus.ElMessage.warning('请先选择内存接口'); return; }
        if(!mbForm.ramCount){ ElementPlus.ElMessage.warning('请先选择内存数量'); return; }
      }
      mbParts.value.push({
        id: Date.now(),
        platform: bareMode.mb ? '' : mbForm.platform,
        socket: bareMode.mb ? '' : mbForm.socket,
        chipset: bareMode.mb ? '' : mbForm.chipset,
        size: bareMode.mb ? '' : mbForm.size,
        memType: bareMode.mb ? '' : mbForm.memType,
        ramCount: bareMode.mb ? '' : mbForm.ramCount,
        powerLevel: bareMode.mb ? '' : mbForm.powerLevel,
        name: mbInput.name.trim(),
        detail: mbInput.detail.trim(),
        specs: { ...mbDetail },
        imgIds: (mbInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await mbSave();
      mbInput.name=''; mbInput.detail='';
      mbInput.imgIds = [];
      clearDetail(mbDetail);
      ElementPlus.ElMessage.success('已添加');
    };
    const removeMbPart = (id) => {
      const part = mbParts.value.find(p => p.id===id);
      if(!part) return;
      const tip = `确定删除该型号吗？\n型号：${part.name}`;
      ElementPlus.ElMessageBox.confirm(tip, '提示', { type:'warning', lockScroll:false })
        .then(async () => {
          mbParts.value = mbParts.value.filter(p => p.id!==id);
          await mbSave();
          ElementPlus.ElMessage.success('已删除');
        }).catch(() => {});
    };
    const toggleOfflineMbPart = (id) => {
      confirmAndToggleOffline(mbParts.value.find(p => p.id===id), mbSave);
    };
    // 主板编辑弹窗
    const mbEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });
    const mbEditSocketList = computed(() =>
      mbEditDialog.data.platform ? (MB_SOCKET_MAP[mbEditDialog.data.platform]||[]) : []
    );
    const mbEditChipsetList = computed(() =>
      mbEditDialog.data.socket ? (MB_CHIPSET_MAP[mbEditDialog.data.socket]||[]) : []
    );
    const onMbEditPlatformChange = () => { mbEditDialog.data.socket=''; mbEditDialog.data.chipset=''; mbEditDialog.data.size=''; mbEditDialog.data.memType=''; mbEditDialog.data.ramCount=''; mbEditDialog.data.powerLevel=''; };
    const onMbEditSocketChange = () => { mbEditDialog.data.chipset=''; mbEditDialog.data.size=''; mbEditDialog.data.memType=''; mbEditDialog.data.ramCount=''; mbEditDialog.data.powerLevel=''; };
    // 主板编辑弹窗：单选可取消
    const toggleMbEditSize = (val, e) => {
      if(mbEditDialog.data.size === val){ mbEditDialog.data.size = ''; e.preventDefault(); }
    };
    const toggleMbEditMemType = (val, e) => {
      if(mbEditDialog.data.memType === val){ mbEditDialog.data.memType = ''; e.preventDefault(); }
    };
    const toggleMbEditRam = (val, e) => {
      if(mbEditDialog.data.ramCount === val){ mbEditDialog.data.ramCount = ''; e.preventDefault(); }
    };
    const toggleMbEditPower = (val, e) => {
      if(mbEditDialog.data.powerLevel === val){ mbEditDialog.data.powerLevel = ''; e.preventDefault(); }
    };
    const editMbPart = (row) => {
      mbEditDialog.row = row;
      mbEditDialog.data = reactive({
        platform: row.platform, socket: row.socket, chipset: row.chipset,
        size: row.size || '', memType: row.memType || '',
        ramCount: row.ramCount || '', powerLevel: row.powerLevel || '',
        name: row.name, detail: row.detail
      });
      mbEditDialog.specs = { ...(row.specs || {}) };
      mbEditDialog.bareMode = isBarePart(row, 'mb');
      markEditOpened(mbEditDialog);
    };
    const saveMbEdit = async () => {
      if(!mbEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      if(!mbEditDialog.bareMode && !mbEditDialog.data.chipset){ ElementPlus.ElMessage.warning('请选择芯片组'); return; }
      if(!mbEditDialog.bareMode && !mbEditDialog.data.size){ ElementPlus.ElMessage.warning('请选择版型'); return; }
      if(!mbEditDialog.bareMode && mbEditDialog.data.socket==='LGA1700' && !mbEditDialog.data.memType){ ElementPlus.ElMessage.warning('请选择内存接口'); return; }
      if(!mbEditDialog.bareMode && !mbEditDialog.data.ramCount){ ElementPlus.ElMessage.warning('请选择内存数量'); return; }
      const row = mbEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.platform = mbEditDialog.bareMode ? '' : mbEditDialog.data.platform;
      row.socket = mbEditDialog.bareMode ? '' : mbEditDialog.data.socket;
      row.chipset = mbEditDialog.bareMode ? '' : mbEditDialog.data.chipset;
      row.size = mbEditDialog.bareMode ? '' : mbEditDialog.data.size;
      row.memType = mbEditDialog.bareMode ? '' : mbEditDialog.data.memType;
      row.ramCount = mbEditDialog.bareMode ? '' : mbEditDialog.data.ramCount;
      row.powerLevel = mbEditDialog.bareMode ? '' : mbEditDialog.data.powerLevel;
      row.name = mbEditDialog.data.name.trim();
      row.detail = mbEditDialog.data.detail.trim();
      row.specs = { ...mbEditDialog.specs };
      await mbSave();
      mbEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };
    // 主板详情弹窗（复用 detailDialog）
    const showMbDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('mb', row),
        freeRows: buildFreeRows('mb', row),
        specList: buildSpecList(row.specs, 'mb')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 内存入库逻辑（三级：DDR代数→频率→CL时序 + 原厂颗粒） ---------- */
    const ramForm = reactive({ ddr:ALL, speed:ALL, cl:ALL, vendor:'', capacity:'' });
    const ramInput = reactive({ name:'', detail:'' });
    const ramDetail = reactive({ cooling:'', lighting:'', voltage:'', oc:'' });
    const ramParts = ref([]);
    const ramDdrList = [ALL, ...RAM_DDR];
    const ramVendorOptions = RAM_VENDOR_OPTIONS;
    const ramCapacityOptions = RAM_CAPACITY_OPTIONS;

    const ramLoad = async () => {
      try{
        const arr = await dataService.loadCat('ram') || [];
        ramParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }
      catch{ ramParts.value = []; }
    };
    const ramSave = () => { dataService.saveCat('ram', ramParts.value); };

    const ramAvailableSpeeds = computed(() =>
      ramForm.ddr!==ALL ? [ALL, ...(RAM_SPEED_MAP[ramForm.ddr]||[])] : []
    );
    const ramAvailableCls = computed(() =>
      ramForm.speed!==ALL ? [ALL, ...(RAM_CL_MAP[ramForm.speed]||[])] : []
    );
    const ramCanInput = computed(() =>
      !!bareMode.ram || (ramForm.ddr!==ALL && ramForm.speed!==ALL && ramForm.cl!==ALL)
    );
    const ramFilteredList = computed(() => {
      let list = ramParts.value;
      if(ramForm.ddr!==ALL) list = list.filter(p => p.ddr===ramForm.ddr);
      if(ramForm.speed!==ALL) list = list.filter(p => p.speed===ramForm.speed);
      if(ramForm.cl!==ALL) list = list.filter(p => p.cl===ramForm.cl);
      if(ramForm.vendor) list = list.filter(p => p.vendor===ramForm.vendor);
      if(ramForm.capacity) list = list.filter(p => p.capacity===ramForm.capacity);
      return list;
    });

    const onRamDdrChange = () => {
      ramForm.speed = ALL; ramForm.cl = ALL; ramForm.vendor = ''; ramForm.capacity = '';
    };
    const onRamSpeedChange = () => {
      ramForm.cl = ALL; ramForm.vendor = ''; ramForm.capacity = '';
    };
    const onRamClChange = () => {
      ramForm.vendor = ''; ramForm.capacity = '';
    };
    // 原厂/容量：单选可取消
    const toggleRamVendor = (val, e) => {
      if(ramForm.vendor === val){ ramForm.vendor = ''; e.preventDefault(); }
    };
    const toggleRamCapacity = (val, e) => {
      if(ramForm.capacity === val){ ramForm.capacity = ''; e.preventDefault(); }
    };
    const addRamPart = async () => {
      if(!ramInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.ram){
        if(ramForm.ddr===ALL){ ElementPlus.ElMessage.warning('请先选择代数'); return; }
        if(ramForm.speed===ALL){ ElementPlus.ElMessage.warning('请先选择频率'); return; }
        if(ramForm.cl===ALL){ ElementPlus.ElMessage.warning('请先选择CL时序'); return; }
        if(!ramForm.capacity){ ElementPlus.ElMessage.warning('请先选择容量'); return; }
      }
      ramParts.value.push({
        id: Date.now(),
        ddr: bareMode.ram ? '' : ramForm.ddr,
        speed: bareMode.ram ? '' : ramForm.speed,
        cl: bareMode.ram ? '' : ramForm.cl,
        vendor: bareMode.ram ? '' : ramForm.vendor,
        capacity: bareMode.ram ? '' : ramForm.capacity,
        name: ramInput.name.trim(),
        detail: ramInput.detail.trim(),
        specs: { ...ramDetail },
        imgIds: (ramInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await ramSave();
      ramInput.name=''; ramInput.detail='';
      ramInput.imgIds = [];
      clearDetail(ramDetail);
      ElementPlus.ElMessage.success('已添加');
    };
    const removeRamPart = (id) => {
      const part = ramParts.value.find(p => p.id===id);
      if(!part) return;
      const tip = `确定删除该型号吗？\n型号：${part.name}`;
      ElementPlus.ElMessageBox.confirm(tip, '提示', { type:'warning', lockScroll:false })
        .then(async () => {
          ramParts.value = ramParts.value.filter(p => p.id!==id);
          await ramSave();
          ElementPlus.ElMessage.success('已删除');
        }).catch(() => {});
    };
    const toggleOfflineRamPart = (id) => {
      confirmAndToggleOffline(ramParts.value.find(p => p.id===id), ramSave);
    };
    // 内存编辑弹窗
    const ramEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });
    const ramEditSpeedList = computed(() =>
      ramEditDialog.data.ddr ? (RAM_SPEED_MAP[ramEditDialog.data.ddr]||[]) : []
    );
    const ramEditClList = computed(() =>
      ramEditDialog.data.speed ? (RAM_CL_MAP[ramEditDialog.data.speed]||[]) : []
    );
    const onRamEditDdrChange = () => { ramEditDialog.data.speed=''; ramEditDialog.data.cl=''; ramEditDialog.data.vendor=''; ramEditDialog.data.capacity=''; };
    const onRamEditSpeedChange = () => { ramEditDialog.data.cl=''; ramEditDialog.data.vendor=''; ramEditDialog.data.capacity=''; };
    const toggleRamEditVendor = (val, e) => {
      if(ramEditDialog.data.vendor === val){ ramEditDialog.data.vendor = ''; e.preventDefault(); }
    };
    const toggleRamEditCapacity = (val, e) => {
      if(ramEditDialog.data.capacity === val){ ramEditDialog.data.capacity = ''; e.preventDefault(); }
    };
    const editRamPart = (row) => {
      ramEditDialog.row = row;
      ramEditDialog.data = reactive({
        ddr: row.ddr, speed: row.speed, cl: row.cl,
        vendor: row.vendor || '', capacity: row.capacity || '',
        name: row.name, detail: row.detail
      });
      ramEditDialog.specs = { ...(row.specs || {}) };
      ramEditDialog.bareMode = isBarePart(row, 'ram');
      markEditOpened(ramEditDialog);
    };
    const saveRamEdit = async () => {
      if(!ramEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      if(!ramEditDialog.bareMode && !ramEditDialog.data.cl){ ElementPlus.ElMessage.warning('请选择 CAS CL 时序'); return; }
      if(!ramEditDialog.bareMode && !ramEditDialog.data.capacity){ ElementPlus.ElMessage.warning('请选择容量'); return; }
      const row = ramEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.ddr = ramEditDialog.bareMode ? '' : ramEditDialog.data.ddr;
      row.speed = ramEditDialog.bareMode ? '' : ramEditDialog.data.speed;
      row.cl = ramEditDialog.bareMode ? '' : ramEditDialog.data.cl;
      row.vendor = ramEditDialog.bareMode ? '' : ramEditDialog.data.vendor;
      row.capacity = ramEditDialog.bareMode ? '' : ramEditDialog.data.capacity;
      row.name = ramEditDialog.data.name.trim();
      row.detail = ramEditDialog.data.detail.trim();
      row.specs = { ...ramEditDialog.specs };
      await ramSave();
      ramEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };
    // 内存详情弹窗（复用 detailDialog）
    const showRamDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('ram', row),
        freeRows: buildFreeRows('ram', row),
        specList: buildSpecList(row.specs, 'ram')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 硬盘入库逻辑（条件级联：种类→型号→协议→代数 + 转速/容量/原厂） ---------- */
    const SSD_STORAGE_KEY = 'diy_ssd_parts';
    const ssdForm = reactive({ type:ALL, model:ALL, protocol:ALL, gen:ALL, rpm:'', capacity:'', vendor:'' });
    const ssdInput = reactive({ name:'', detail:'' });
    const ssdDetail = reactive({ size:'', flashType:'', cache:'', readSpeed:'', writeSpeed:'', randRead:'', randWrite:'', workTemp:'', storageTemp:'' });
    const ssdParts = ref([]);
    const ssdCapacityOptions = SSD_CAPACITY_OPTIONS;
    const ssdVendorOptions = SSD_VENDOR_OPTIONS;
    const hddRpmOptions = HDD_RPM_OPTIONS;
    const hddCapacityOptions = HDD_CAPACITY_OPTIONS;
    const hddVendorOptions = HDD_VENDOR_OPTIONS;
    const ssdEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });

    // 容量/原厂何时显示：固态硬盘路线且到达终端节点（2.5寸 SATA SSD / M.2 SATA / M.2 NVMe+代数）
    const ssdCanShowAttr = computed(() => {
      if(ssdForm.type !== '固态硬盘') return false;
      // 2.5寸 SATA SSD：选了型号即可
      if(ssdForm.model === '2.5寸 SATA SSD') return true;
      // M.2 固态：需选协议
      if(ssdForm.model === 'M.2 固态'){
        if(ssdForm.protocol === 'M.2 SATA') return true;
        if(ssdForm.protocol === 'M.2 NVMe' && ssdForm.gen) return true;
      }
      return false;
    });
    // 录入区何时显示：机械硬盘选了种类即可；固态硬盘需到达终端节点；裸标模式直接显示
    const ssdCanInput = computed(() => {
      if(!!bareMode.ssd) return true;
      if(ssdForm.type === '机械硬盘') return true;
      return ssdCanShowAttr.value;
    });

    const ssdFilteredList = computed(() => {
      let list = ssdParts.value;
      if(ssdForm.type !== ALL) list = list.filter(p => p.type === ssdForm.type);
      if(ssdForm.model !== ALL) list = list.filter(p => p.model === ssdForm.model);
      if(ssdForm.protocol !== ALL) list = list.filter(p => p.protocol === ssdForm.protocol);
      if(ssdForm.gen !== ALL) list = list.filter(p => p.gen === ssdForm.gen);
      if(ssdForm.rpm) list = list.filter(p => p.rpm === ssdForm.rpm);
      if(ssdForm.capacity) list = list.filter(p => p.capacity === ssdForm.capacity);
      if(ssdForm.vendor) list = list.filter(p => p.vendor === ssdForm.vendor);
      return list;
    });

    // 级联重置：切换种类时清空所有下级 + 录入区
    const onSsdTypeChange = () => {
      ssdForm.model = ALL; ssdForm.protocol = ALL; ssdForm.gen = ALL;
      ssdForm.rpm = ''; ssdForm.capacity = ''; ssdForm.vendor = '';
    };
    const onSsdModelChange = () => {
      ssdForm.protocol = ALL; ssdForm.gen = ALL;
      ssdForm.capacity = ''; ssdForm.vendor = '';
    };
    const onSsdProtocolChange = () => {
      ssdForm.gen = ALL;
      ssdForm.capacity = ''; ssdForm.vendor = '';
    };
    const onSsdGenChange = () => {
      ssdForm.capacity = ''; ssdForm.vendor = '';
    };
    // 转速 / 容量 / 原厂：单选可取消
    const toggleSsdRpm = (val, e) => {
      if(ssdForm.rpm === val){ ssdForm.rpm = ''; e.preventDefault(); }
    };
    const toggleSsdCapacity = (val, e) => {
      if(ssdForm.capacity === val){ ssdForm.capacity = ''; e.preventDefault(); }
    };
    const toggleSsdVendor = (val, e) => {
      if(ssdForm.vendor === val){ ssdForm.vendor = ''; e.preventDefault(); }
    };

    const ssdSave = () => { dataService.saveCat('ssd', ssdParts.value); };
    const ssdLoad = async () => {
      try{
        const arr = await dataService.loadCat('ssd') || [];
        ssdParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }catch{ ssdParts.value = []; }
    };

    const addSsdPart = async () => {
      if(!ssdInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.ssd){
        if(ssdForm.type===ALL){ ElementPlus.ElMessage.warning('请先选择种类'); return; }
        // 机械硬盘：转速和容量必选
        if(ssdForm.type === '机械硬盘'){
          if(!ssdForm.rpm){ ElementPlus.ElMessage.warning('请先选择转速'); return; }
          if(!ssdForm.capacity){ ElementPlus.ElMessage.warning('请先选择容量'); return; }
        }
        // 固态硬盘：型号/协议/代数/容量必选
        if(ssdForm.type === '固态硬盘'){
          if(ssdForm.model===ALL){ ElementPlus.ElMessage.warning('请先选择型号'); return; }
          if(ssdForm.protocol===ALL){ ElementPlus.ElMessage.warning('请先选择协议'); return; }
          if(ssdForm.protocol==='M.2 NVMe' && ssdForm.gen===ALL){ ElementPlus.ElMessage.warning('请先选择代数'); return; }
          if(!ssdForm.capacity){ ElementPlus.ElMessage.warning('请先选择容量'); return; }
        }
      }
      ssdParts.value.push({
        id: Date.now(),
        type: bareMode.ssd ? '' : ssdForm.type,
        model: bareMode.ssd ? '' : ssdForm.model,
        protocol: bareMode.ssd ? '' : ssdForm.protocol,
        gen: bareMode.ssd ? '' : ssdForm.gen,
        rpm: bareMode.ssd ? '' : ssdForm.rpm,
        capacity: bareMode.ssd ? '' : ssdForm.capacity,
        vendor: bareMode.ssd ? '' : ssdForm.vendor,
        name: ssdInput.name.trim(),
        detail: ssdInput.detail.trim(),
        specs: { ...ssdDetail },
        imgIds: (ssdInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await ssdSave();
      ssdInput.name=''; ssdInput.detail='';
      ssdInput.imgIds = [];
      clearDetail(ssdDetail);
      ElementPlus.ElMessage.success('已添加');
    };

    const removeSsdPart = (id) => {
      const row = ssdParts.value.find(p => p.id === id);
      ElementPlus.ElMessageBox.confirm(
        `确定删除「${row.name}」？`,
        '删除确认',
        { confirmButtonText:'确定删除', cancelButtonText:'取消', type:'warning', lockScroll:false }
      ).then(async () => {
        ssdParts.value = ssdParts.value.filter(p => p.id !== id);
        await ssdSave();
        ElementPlus.ElMessage.success('已删除');
      }).catch(() => {});
    };
    const toggleOfflineSsdPart = (id) => {
      confirmAndToggleOffline(ssdParts.value.find(p => p.id===id), ssdSave);
    };

    // 编辑弹窗：容量/原厂何时显示（与主表单逻辑一致）
    const ssdEditCanShowAttr = computed(() => {
      const d = ssdEditDialog.data;
      if(!d || d.type !== '固态硬盘') return false;
      if(d.model === '2.5寸 SATA SSD') return true;
      if(d.model === 'M.2 固态'){
        if(d.protocol === 'M.2 SATA') return true;
        if(d.protocol === 'M.2 NVMe' && d.gen) return true;
      }
      return false;
    });
    const onSsdEditTypeChange = () => {
      ssdEditDialog.data.model=''; ssdEditDialog.data.protocol=''; ssdEditDialog.data.gen='';
      ssdEditDialog.data.rpm=''; ssdEditDialog.data.capacity=''; ssdEditDialog.data.vendor='';
    };
    const onSsdEditModelChange = () => {
      ssdEditDialog.data.protocol=''; ssdEditDialog.data.gen='';
      ssdEditDialog.data.capacity=''; ssdEditDialog.data.vendor='';
    };
    const onSsdEditProtocolChange = () => {
      ssdEditDialog.data.gen='';
      ssdEditDialog.data.capacity=''; ssdEditDialog.data.vendor='';
    };
    const toggleSsdEditRpm = (val, e) => {
      if(ssdEditDialog.data.rpm === val){ ssdEditDialog.data.rpm = ''; e.preventDefault(); }
    };
    const toggleSsdEditCapacity = (val, e) => {
      if(ssdEditDialog.data.capacity === val){ ssdEditDialog.data.capacity = ''; e.preventDefault(); }
    };
    const toggleSsdEditVendor = (val, e) => {
      if(ssdEditDialog.data.vendor === val){ ssdEditDialog.data.vendor = ''; e.preventDefault(); }
    };
    const editSsdPart = (row) => {
      ssdEditDialog.row = row;
      ssdEditDialog.data = reactive({
        type: row.type, model: row.model || '', protocol: row.protocol || '', gen: row.gen || '',
        rpm: row.rpm || '', capacity: row.capacity || '', vendor: row.vendor || '',
        name: row.name, detail: row.detail
      });
      ssdEditDialog.specs = { ...(row.specs || {}) };
      ssdEditDialog.bareMode = isBarePart(row, 'ssd');
      markEditOpened(ssdEditDialog);
    };
    const saveSsdEdit = async () => {
      if(!ssdEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      const d = ssdEditDialog.data;
      if(!ssdEditDialog.bareMode){
        // 机械硬盘：转速和容量必选
        if(d.type === '机械硬盘'){
          if(!d.rpm){ ElementPlus.ElMessage.warning('请选择转速'); return; }
          if(!d.capacity){ ElementPlus.ElMessage.warning('请选择容量'); return; }
        }
        // 固态硬盘：容量必选
        if(d.type === '固态硬盘' && !d.capacity){ ElementPlus.ElMessage.warning('请选择容量'); return; }
      }
      const row = ssdEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.type = ssdEditDialog.bareMode ? '' : d.type;
      row.model = ssdEditDialog.bareMode ? '' : d.model;
      row.protocol = ssdEditDialog.bareMode ? '' : d.protocol;
      row.gen = ssdEditDialog.bareMode ? '' : d.gen;
      row.rpm = ssdEditDialog.bareMode ? '' : d.rpm;
      row.capacity = ssdEditDialog.bareMode ? '' : d.capacity;
      row.vendor = ssdEditDialog.bareMode ? '' : d.vendor;
      row.name = d.name.trim(); row.detail = d.detail.trim();
      row.specs = { ...ssdEditDialog.specs };
      await ssdSave();
      ssdEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };

    // 硬盘详情弹窗（复用 detailDialog）
    const showSsdDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('ssd', row),
        freeRows: buildFreeRows('ssd', row),
        specList: buildSpecList(row.specs, 'ssd')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 电源入库逻辑（无层级，纯分类） ---------- */
    const PSU_STORAGE_KEY = 'diy_psu_parts';
    const psuForm = reactive({ watt:'', size:'', vgaPower:[], efficiency:'', cable:'' });
    // 录入区何时显示：非裸标模式下需选完必选项（功率+尺寸+显卡供电）
    const psuCanInput = computed(() => !!bareMode.psu || (!!psuForm.watt && !!psuForm.size && !!psuForm.vgaPower.length));
    const psuInput = reactive({ name:'', detail:'' });
    const psuDetail = reactive({ size:'', cpuConnector:'', hpwr16:'', hdConnector:'', pcie62:'', pfc:'', intelSpec:'', peripheralConnector:'', output12V:'', lighting:'' });
    const psuParts = ref([]);
    const psuWattOptions = PSU_WATT_OPTIONS;
    const psuSizeOptions = PSU_SIZE_OPTIONS;
    const psuVgaPowerOptions = PSU_VGA_POWER_OPTIONS;
    const psuEfficiencyOptions = PSU_EFFICIENCY_OPTIONS;
    const psuCableOptions = PSU_CABLE_OPTIONS;
    const psuEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });

    // 过滤：watt/size 完全匹配；vgaPower 子集匹配（被选项数组包含于商品项）
    const psuFilteredList = computed(() => {
      let list = psuParts.value;
      if(psuForm.watt) list = list.filter(p => p.watt === psuForm.watt);
      if(psuForm.size) list = list.filter(p => p.size === psuForm.size);
      if(psuForm.vgaPower && psuForm.vgaPower.length){
        list = list.filter(p => psuForm.vgaPower.every(v => (p.vgaPower||[]).includes(v)));
      }
      if(psuForm.efficiency) list = list.filter(p => p.efficiency === psuForm.efficiency);
      if(psuForm.cable) list = list.filter(p => p.cable === psuForm.cable);
      return list;
    });

    // 单选可取消 toggle
    const togglePsuWatt = (val, e) => {
      if(psuForm.watt === val){ psuForm.watt = ''; e.preventDefault(); }
    };
    const togglePsuSize = (val, e) => {
      if(psuForm.size === val){ psuForm.size = ''; e.preventDefault(); }
    };
    const togglePsuEfficiency = (val, e) => {
      if(psuForm.efficiency === val){ psuForm.efficiency = ''; e.preventDefault(); }
    };
    const togglePsuCable = (val, e) => {
      if(psuForm.cable === val){ psuForm.cable = ''; e.preventDefault(); }
    };

    const psuSave = () => { dataService.saveCat('psu', psuParts.value); };
    const psuLoad = async () => {
      try{
        const arr = await dataService.loadCat('psu') || [];
        psuParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }catch{ psuParts.value = []; }
    };

    const addPsuPart = async () => {
      if(!psuInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.psu){
        if(!psuForm.watt){ ElementPlus.ElMessage.warning('请先选择额定功率'); return; }
        if(!psuForm.size){ ElementPlus.ElMessage.warning('请先选择尺寸'); return; }
        if(!psuForm.vgaPower || !psuForm.vgaPower.length){ ElementPlus.ElMessage.warning('请先选择显卡供电'); return; }
      }
      psuParts.value.push({
        id: Date.now(),
        watt: bareMode.psu ? '' : psuForm.watt,
        size: bareMode.psu ? '' : psuForm.size,
        vgaPower: bareMode.psu ? [] : [...psuForm.vgaPower],
        efficiency: bareMode.psu ? '' : psuForm.efficiency,
        cable: bareMode.psu ? '' : psuForm.cable,
        name: psuInput.name.trim(),
        detail: psuInput.detail.trim(),
        specs: { ...psuDetail },
        imgIds: (psuInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await psuSave();
      psuInput.name=''; psuInput.detail='';
      psuInput.imgIds = [];
      clearDetail(psuDetail);
      ElementPlus.ElMessage.success('已添加');
    };

    const removePsuPart = (id) => {
      const row = psuParts.value.find(p => p.id === id);
      ElementPlus.ElMessageBox.confirm(
        `确定删除「${row.name}」？`,
        '删除确认',
        { confirmButtonText:'确定删除', cancelButtonText:'取消', type:'warning', lockScroll:false }
      ).then(async () => {
        psuParts.value = psuParts.value.filter(p => p.id !== id);
        await psuSave();
        ElementPlus.ElMessage.success('已删除');
      }).catch(() => {});
    };
    const toggleOfflinePsuPart = (id) => {
      confirmAndToggleOffline(psuParts.value.find(p => p.id===id), psuSave);
    };

    // 编辑弹窗 toggle
    const togglePsuEditWatt = (val, e) => {
      if(psuEditDialog.data.watt === val){ psuEditDialog.data.watt = ''; e.preventDefault(); }
    };
    const togglePsuEditSize = (val, e) => {
      if(psuEditDialog.data.size === val){ psuEditDialog.data.size = ''; e.preventDefault(); }
    };
    const togglePsuEditEfficiency = (val, e) => {
      if(psuEditDialog.data.efficiency === val){ psuEditDialog.data.efficiency = ''; e.preventDefault(); }
    };
    const togglePsuEditCable = (val, e) => {
      if(psuEditDialog.data.cable === val){ psuEditDialog.data.cable = ''; e.preventDefault(); }
    };
    const editPsuPart = (row) => {
      psuEditDialog.row = row;
      psuEditDialog.data = reactive({
        watt: row.watt || '', size: row.size || '',
        vgaPower: [...(row.vgaPower||[])],
        efficiency: row.efficiency || '', cable: row.cable || '',
        name: row.name, detail: row.detail
      });
      psuEditDialog.specs = { ...(row.specs || {}) };
      psuEditDialog.bareMode = isBarePart(row, 'psu');
      markEditOpened(psuEditDialog);
    };
    const savePsuEdit = async () => {
      if(!psuEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      const d = psuEditDialog.data;
      if(!psuEditDialog.bareMode){
        if(!d.watt){ ElementPlus.ElMessage.warning('请选择额定功率'); return; }
        if(!d.size){ ElementPlus.ElMessage.warning('请选择尺寸'); return; }
        if(!d.vgaPower || !d.vgaPower.length){ ElementPlus.ElMessage.warning('请选择显卡供电'); return; }
      }
      const row = psuEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.watt = psuEditDialog.bareMode ? '' : d.watt;
      row.size = psuEditDialog.bareMode ? '' : d.size;
      row.vgaPower = psuEditDialog.bareMode ? [] : [...d.vgaPower];
      row.efficiency = psuEditDialog.bareMode ? '' : d.efficiency;
      row.cable = psuEditDialog.bareMode ? '' : d.cable;
      row.name = d.name.trim(); row.detail = d.detail.trim();
      row.specs = { ...psuEditDialog.specs };
      await psuSave();
      psuEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };

    // 电源详情弹窗（复用 detailDialog）
    const showPsuDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('psu', row),
        freeRows: buildFreeRows('psu', row),
        specList: buildSpecList(row.specs, 'psu')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 散热器入库逻辑（层级：散热→风冷类型→塔式类型） ---------- */
    const COOLER_STORAGE_KEY = 'diy_cooler_parts';
    const coolerForm = reactive({ type:ALL, subType:ALL, tower:ALL, waterType:ALL, sockets:[] });
    const coolerInput = reactive({ name:'', detail:'' });
    const coolerDetail = reactive({ airSize:'', airFanQty:'', airFanSize:'', airRpm:'', airAirflow:'', airPressure:'', airNoise:'', airHeatPipes:'', airLighting:'', waterLighting:'', waterSize:'', waterRpm:'', waterAirflow:'', waterPressure:'', waterNoise:'', waterHeadSize:'', waterPumpRpm:'' });
    const coolerParts = ref([]);
    const coolerSocketOptions = COOLER_SOCKET_OPTIONS;
    const coolerEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });

    // 录入区何时显示：水冷选了具体水冷类型；风冷需到达终端节点；裸标模式直接显示
    const coolerCanInput = computed(() => {
      if(!!bareMode.cooler) return true;
      if(coolerForm.type === '水冷') return coolerForm.waterType !== ALL;
      if(coolerForm.type === '风冷'){
        if(coolerForm.subType === '下压式') return true;
        if(coolerForm.subType === '塔式' && coolerForm.tower !== ALL) return true;
      }
      return false;
    });

    const coolerFilteredList = computed(() => {
      let list = coolerParts.value;
      if(coolerForm.type !== ALL) list = list.filter(p => p.type === coolerForm.type);
      if(coolerForm.subType !== ALL) list = list.filter(p => p.subType === coolerForm.subType);
      if(coolerForm.tower !== ALL) list = list.filter(p => p.tower === coolerForm.tower);
      if(coolerForm.waterType !== ALL) list = list.filter(p => p.waterType === coolerForm.waterType);
      if(coolerForm.sockets && coolerForm.sockets.length){
        list = list.filter(p => coolerForm.sockets.every(s => (p.sockets||[]).includes(s)));
      }
      return list;
    });

    // 级联重置
    const onCoolerTypeChange = () => {
      coolerForm.subType = ALL; coolerForm.tower = ALL; coolerForm.waterType = ALL; coolerForm.sockets = [];
    };
    const onCoolerSubChange = () => {
      coolerForm.tower = ALL;
    };
    const onCoolerTowerChange = () => {
    };
    const onCoolerWaterTypeChange = () => {
    };

    const coolerSave = () => { dataService.saveCat('cooler', coolerParts.value); };
    const coolerLoad = async () => {
      try{
        const arr = await dataService.loadCat('cooler') || [];
        coolerParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }catch{ coolerParts.value = []; }
    };

    const addCoolerPart = async () => {
      if(!coolerInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.cooler){
        if(coolerForm.type===ALL){ ElementPlus.ElMessage.warning('请先选择散热类型'); return; }
        if(coolerForm.type==='水冷' && coolerForm.waterType===ALL){ ElementPlus.ElMessage.warning('请先选择水冷类型'); return; }
        if(coolerForm.type==='风冷'){
          if(coolerForm.subType===ALL){ ElementPlus.ElMessage.warning('请先选择风冷类型'); return; }
          if(coolerForm.subType==='塔式' && coolerForm.tower===ALL){ ElementPlus.ElMessage.warning('请先选择塔类型'); return; }
        }
        if(!coolerForm.sockets.length){ ElementPlus.ElMessage.warning('请先选择插槽'); return; }
      }
      coolerParts.value.push({
        id: Date.now(),
        type: bareMode.cooler ? '' : coolerForm.type,
        subType: bareMode.cooler ? '' : coolerForm.subType,
        tower: bareMode.cooler ? '' : coolerForm.tower,
        waterType: bareMode.cooler ? '' : coolerForm.waterType,
        sockets: bareMode.cooler ? [] : [...coolerForm.sockets],
        name: coolerInput.name.trim(),
        detail: coolerInput.detail.trim(),
        specs: { ...coolerDetail },
        imgIds: (coolerInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await coolerSave();
      coolerInput.name=''; coolerInput.detail='';
      coolerInput.imgIds = [];
      clearDetail(coolerDetail);
      ElementPlus.ElMessage.success('已添加');
    };

    const removeCoolerPart = (id) => {
      const row = coolerParts.value.find(p => p.id === id);
      ElementPlus.ElMessageBox.confirm(
        `确定删除「${row.name}」？`,
        '删除确认',
        { confirmButtonText:'确定删除', cancelButtonText:'取消', type:'warning', lockScroll:false }
      ).then(async () => {
        coolerParts.value = coolerParts.value.filter(p => p.id !== id);
        await coolerSave();
        ElementPlus.ElMessage.success('已删除');
      }).catch(() => {});
    };
    const toggleOfflineCoolerPart = (id) => {
      confirmAndToggleOffline(coolerParts.value.find(p => p.id===id), coolerSave);
    };

    // 编辑弹窗级联重置
    const onCoolerEditTypeChange = () => {
      coolerEditDialog.data.subType=''; coolerEditDialog.data.tower=''; coolerEditDialog.data.waterType=''; coolerEditDialog.data.sockets=[];
    };
    const onCoolerEditSubChange = () => {
      coolerEditDialog.data.tower='';
    };
    const editCoolerPart = (row) => {
      coolerEditDialog.row = row;
      coolerEditDialog.data = reactive({
        type: row.type, subType: row.subType || '', tower: row.tower || '',
        waterType: row.waterType || '',
        sockets: [...(row.sockets||[])],
        name: row.name, detail: row.detail
      });
      coolerEditDialog.specs = { ...(row.specs || {}) };
      coolerEditDialog.bareMode = isBarePart(row, 'cooler');
      markEditOpened(coolerEditDialog);
    };
    const saveCoolerEdit = async () => {
      if(!coolerEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      const d = coolerEditDialog.data;
      const row = coolerEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.type = coolerEditDialog.bareMode ? '' : d.type;
      row.subType = coolerEditDialog.bareMode ? '' : d.subType;
      row.tower = coolerEditDialog.bareMode ? '' : d.tower;
      row.waterType = coolerEditDialog.bareMode ? '' : d.waterType;
      row.sockets = coolerEditDialog.bareMode ? [] : [...d.sockets];
      row.name = d.name.trim(); row.detail = d.detail.trim();
      row.specs = { ...coolerEditDialog.specs };
      await coolerSave();
      coolerEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };

    // 散热器详情弹窗（复用 detailDialog）
    const showCoolerDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('cooler', row),
        freeRows: buildFreeRows('cooler', row),
        specList: buildSpecList(row.specs, 'cooler')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 风扇入库逻辑（无层级，纯可选分类） ---------- */
    const fanForm = reactive({ size:'', thickness:'', light:'' });
    // 录入区何时显示：非裸标模式下至少选一项分类（尺寸/厚度/灯效）
    const fanCanInput = computed(() => !!bareMode.fan || (!!fanForm.size || !!fanForm.thickness || !!fanForm.light));
    const fanInput = reactive({ name:'', detail:'' });
    const fanDetail = reactive({ lighting:'', power:'', size:'', blades:'', bearing:'', rpm:'', airflow:'', pressure:'', noise:'' });
    const fanParts = ref([]);
    const fanSizeOptions = FAN_SIZE_OPTIONS;
    const fanThicknessOptions = FAN_THICKNESS_OPTIONS;
    const fanLightOptions = FAN_LIGHT_OPTIONS;
    const fanEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });

    // 过滤：尺寸/厚度/灯效完全匹配，不选不过滤
    const fanFilteredList = computed(() => {
      let list = fanParts.value;
      if(fanForm.size) list = list.filter(p => p.size === fanForm.size);
      if(fanForm.thickness) list = list.filter(p => p.thickness === fanForm.thickness);
      if(fanForm.light) list = list.filter(p => p.light === fanForm.light);
      return list;
    });

    // 单选可取消 toggle
    const toggleFanSize = (val, e) => {
      if(fanForm.size === val){ fanForm.size = ''; e.preventDefault(); }
    };
    const toggleFanThickness = (val, e) => {
      if(fanForm.thickness === val){ fanForm.thickness = ''; e.preventDefault(); }
    };
    const toggleFanLight = (val, e) => {
      if(fanForm.light === val){ fanForm.light = ''; e.preventDefault(); }
    };

    const fanSave = () => { dataService.saveCat('fan', fanParts.value); };
    const fanLoad = async () => {
      try{
        const arr = await dataService.loadCat('fan') || [];
        fanParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }catch{ fanParts.value = []; }
    };

    const addFanPart = async () => {
      if(!fanInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.fan){
        if(!fanForm.size){ ElementPlus.ElMessage.warning('请先选择尺寸'); return; }
        if(!fanForm.thickness){ ElementPlus.ElMessage.warning('请先选择厚度'); return; }
        if(!fanForm.light){ ElementPlus.ElMessage.warning('请先选择灯效'); return; }
      }
      fanParts.value.push({
        id: Date.now(),
        size: bareMode.fan ? '' : fanForm.size,
        thickness: bareMode.fan ? '' : fanForm.thickness,
        light: bareMode.fan ? '' : fanForm.light,
        name: fanInput.name.trim(),
        detail: fanInput.detail.trim(),
        specs: { ...fanDetail },
        imgIds: (fanInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await fanSave();
      fanInput.name=''; fanInput.detail='';
      fanInput.imgIds = [];
      clearDetail(fanDetail);
      ElementPlus.ElMessage.success('已添加');
    };

    const removeFanPart = (id) => {
      const row = fanParts.value.find(p => p.id === id);
      ElementPlus.ElMessageBox.confirm(
        `确定删除「${row.name}」？`,
        '删除确认',
        { confirmButtonText:'确定删除', cancelButtonText:'取消', type:'warning', lockScroll:false }
      ).then(async () => {
        fanParts.value = fanParts.value.filter(p => p.id !== id);
        await fanSave();
        ElementPlus.ElMessage.success('已删除');
      }).catch(() => {});
    };
    const toggleOfflineFanPart = (id) => {
      confirmAndToggleOffline(fanParts.value.find(p => p.id===id), fanSave);
    };

    // 编辑弹窗 toggle
    const toggleFanEditSize = (val, e) => {
      if(fanEditDialog.data.size === val){ fanEditDialog.data.size = ''; e.preventDefault(); }
    };
    const toggleFanEditThickness = (val, e) => {
      if(fanEditDialog.data.thickness === val){ fanEditDialog.data.thickness = ''; e.preventDefault(); }
    };
    const toggleFanEditLight = (val, e) => {
      if(fanEditDialog.data.light === val){ fanEditDialog.data.light = ''; e.preventDefault(); }
    };
    const editFanPart = (row) => {
      fanEditDialog.row = row;
      fanEditDialog.data = reactive({
        size: row.size || '',
        thickness: row.thickness || '',
        light: row.light || '',
        name: row.name, detail: row.detail
      });
      fanEditDialog.specs = { ...(row.specs || {}) };
      fanEditDialog.bareMode = isBarePart(row, 'fan');
      markEditOpened(fanEditDialog);
    };
    const saveFanEdit = async () => {
      if(!fanEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      const d = fanEditDialog.data;
      const row = fanEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.size = fanEditDialog.bareMode ? '' : d.size;
      row.thickness = fanEditDialog.bareMode ? '' : d.thickness;
      row.light = fanEditDialog.bareMode ? '' : d.light;
      row.name = d.name.trim(); row.detail = d.detail.trim();
      row.specs = { ...fanEditDialog.specs };
      await fanSave();
      fanEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };

    // 风扇详情弹窗（复用 detailDialog）
    const showFanDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('fan', row),
        freeRows: buildFreeRows('fan', row),
        specList: buildSpecList(row.specs, 'fan')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 机箱入库逻辑（无层级，纯可选分类） ---------- */
    const caseForm = reactive({ shape:'', board:'', pcie:'', ss25:'', hd35:'', coolerHeight:'', gpuLen:'', gpuWid:'', gpuHig:'', radSize:[], psuSize:'' });
    // 录入区何时显示：非裸标模式下至少选一项分类（形态/版型/PCIE/冷排/电源兼容）
    const caseCanInput = computed(() => !!bareMode.case || (!!caseForm.shape || !!caseForm.board || !!caseForm.pcie || !!caseForm.radSize.length || !!caseForm.psuSize));
    const caseInput = reactive({ name:'', detail:'' });
    const caseDetail = reactive({ psuCompat:'', lighting:'', usbPorts:'', audioPorts:'', frontFan:'', rearFan:'', sideFan:'', backFan:'', bottomFan:'', size:'' });
    const caseParts = ref([]);
    const caseShapeOptions = CASE_SHAPE_OPTIONS;
    const caseBoardOptions = CASE_BOARD_OPTIONS;
    const casePcieOptions = CASE_PCIE_OPTIONS;
    const caseRadOptions = CASE_RAD_OPTIONS;
    const casePsuSizeOptions = PSU_SIZE_OPTIONS;
    const caseEditDialog = reactive({ visible:false, row:null, data:{}, specs:{}, bareMode:false });

    const caseFilteredList = computed(() => {
      let list = caseParts.value;
      if(caseForm.shape) list = list.filter(p => p.shape === caseForm.shape);
      if(caseForm.board) list = list.filter(p => p.board === caseForm.board);
      if(caseForm.pcie) list = list.filter(p => p.pcie === caseForm.pcie);
      if(caseForm.ss25) list = list.filter(p => p.ss25 === caseForm.ss25);
      if(caseForm.hd35) list = list.filter(p => p.hd35 === caseForm.hd35);
      if(caseForm.coolerHeight) list = list.filter(p => p.coolerHeight === caseForm.coolerHeight);
      if(caseForm.gpuLen) list = list.filter(p => p.gpuLen === caseForm.gpuLen);
      if(caseForm.gpuWid) list = list.filter(p => p.gpuWid === caseForm.gpuWid);
      if(caseForm.gpuHig) list = list.filter(p => p.gpuHig === caseForm.gpuHig);
      if(caseForm.radSize.length) list = list.filter(p => caseForm.radSize.every(r => (p.radSize||[]).includes(r)));
      if(caseForm.psuSize) list = list.filter(p => p.psuSize === caseForm.psuSize);
      return list;
    });

    const toggleCaseShape = (val, e) => {
      if(caseForm.shape === val){ caseForm.shape = ''; e.preventDefault(); }
    };
    const toggleCaseBoard = (val, e) => {
      if(caseForm.board === val){ caseForm.board = ''; e.preventDefault(); }
    };
    const toggleCasePcie = (val, e) => {
      if(caseForm.pcie === val){ caseForm.pcie = ''; e.preventDefault(); }
    };
    const toggleCasePsuSize = (val, e) => {
      if(caseForm.psuSize === val){ caseForm.psuSize = ''; e.preventDefault(); }
    };

    const caseSave = () => { dataService.saveCat('case', caseParts.value); };
    const caseLoad = async () => {
      try{
        const arr = await dataService.loadCat('case') || [];
        caseParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }catch{ caseParts.value = []; }
    };

    const addCasePart = async () => {
      if(!caseInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      if(!bareMode.case){
        if(!caseForm.shape){ ElementPlus.ElMessage.warning('请先选择形态'); return; }
        if(!caseForm.board){ ElementPlus.ElMessage.warning('请先选择版型支持'); return; }
        if(!caseForm.pcie){ ElementPlus.ElMessage.warning('请先选择PCIE挡板'); return; }
        if(!caseForm.radSize.length){ ElementPlus.ElMessage.warning('请先选择冷排支持'); return; }
        if(!caseForm.psuSize){ ElementPlus.ElMessage.warning('请先选择电源兼容'); return; }
        if(!caseForm.coolerHeight.trim()){ ElementPlus.ElMessage.warning('请先填写风冷限高'); return; }
        if(!caseForm.gpuLen.trim()){ ElementPlus.ElMessage.warning('请先填写显卡兼容长度'); return; }
      }
      caseParts.value.push({
        id: Date.now(),
        shape: bareMode.case ? '' : caseForm.shape,
        board: bareMode.case ? '' : caseForm.board,
        pcie: bareMode.case ? '' : caseForm.pcie,
        ss25: caseForm.ss25.trim(),
        hd35: caseForm.hd35.trim(),
        coolerHeight: caseForm.coolerHeight.trim(),
        gpuLen: caseForm.gpuLen.trim(),
        gpuWid: caseForm.gpuWid.trim(),
        gpuHig: caseForm.gpuHig.trim(),
        radSize: bareMode.case ? [] : [...caseForm.radSize],
        psuSize: bareMode.case ? '' : caseForm.psuSize,
        name: caseInput.name.trim(),
        detail: caseInput.detail.trim(),
        specs: { ...caseDetail },
        imgIds: (caseInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await caseSave();
      caseInput.name=''; caseInput.detail='';
      caseInput.imgIds = [];
      clearDetail(caseDetail);
      caseForm.ss25=''; caseForm.hd35=''; caseForm.coolerHeight=''; caseForm.gpuLen=''; caseForm.gpuWid=''; caseForm.gpuHig='';
      caseForm.radSize=[]; caseForm.psuSize='';
      ElementPlus.ElMessage.success('已添加');
    };

    const removeCasePart = (id) => {
      const row = caseParts.value.find(p => p.id === id);
      ElementPlus.ElMessageBox.confirm(
        `确定删除「${row.name}」？`,
        '删除确认',
        { confirmButtonText:'确定删除', cancelButtonText:'取消', type:'warning', lockScroll:false }
      ).then(async () => {
        caseParts.value = caseParts.value.filter(p => p.id !== id);
        await caseSave();
        ElementPlus.ElMessage.success('已删除');
      }).catch(() => {});
    };
    const toggleOfflineCasePart = (id) => {
      confirmAndToggleOffline(caseParts.value.find(p => p.id===id), caseSave);
    };

    const toggleCaseEditShape = (val, e) => {
      if(caseEditDialog.data.shape === val){ caseEditDialog.data.shape = ''; e.preventDefault(); }
    };
    const toggleCaseEditBoard = (val, e) => {
      if(caseEditDialog.data.board === val){ caseEditDialog.data.board = ''; e.preventDefault(); }
    };
    const toggleCaseEditPcie = (val, e) => {
      if(caseEditDialog.data.pcie === val){ caseEditDialog.data.pcie = ''; e.preventDefault(); }
    };
    const toggleCaseEditPsuSize = (val, e) => {
      if(caseEditDialog.data.psuSize === val){ caseEditDialog.data.psuSize = ''; e.preventDefault(); }
    };
    const editCasePart = (row) => {
      caseEditDialog.row = row;
      caseEditDialog.data = reactive({
        shape: row.shape || '',
        board: row.board || '',
        pcie: row.pcie || '',
        ss25: row.ss25 || '',
        hd35: row.hd35 || '',
        coolerHeight: row.coolerHeight || '',
        gpuLen: row.gpuLen || '',
        gpuWid: row.gpuWid || '',
        gpuHig: row.gpuHig || '',
        radSize: Array.isArray(row.radSize) ? [...row.radSize] : (row.radSize ? [row.radSize] : []),
        psuSize: row.psuSize || '',
        name: row.name, detail: row.detail
      });
      caseEditDialog.specs = { ...(row.specs || {}) };
      caseEditDialog.bareMode = isBarePart(row, 'case');
      markEditOpened(caseEditDialog);
    };
    const saveCaseEdit = async () => {
      if(!caseEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      const d = caseEditDialog.data;
      const row = caseEditDialog.row;
      // 裸标模式保存时分类字段清空
      row.shape = caseEditDialog.bareMode ? '' : d.shape;
      row.board = caseEditDialog.bareMode ? '' : d.board;
      row.pcie = caseEditDialog.bareMode ? '' : d.pcie;
      row.ss25 = caseEditDialog.bareMode ? '' : d.ss25.trim();
      row.hd35 = caseEditDialog.bareMode ? '' : d.hd35.trim();
      row.coolerHeight = caseEditDialog.bareMode ? '' : d.coolerHeight.trim();
      row.gpuLen = caseEditDialog.bareMode ? '' : d.gpuLen.trim();
      row.gpuWid = caseEditDialog.bareMode ? '' : d.gpuWid.trim();
      row.gpuHig = caseEditDialog.bareMode ? '' : d.gpuHig.trim();
      row.radSize = caseEditDialog.bareMode ? [] : [...d.radSize];
      row.psuSize = caseEditDialog.bareMode ? '' : d.psuSize;
      row.name = d.name.trim(); row.detail = d.detail.trim();
      row.specs = { ...caseEditDialog.specs };
      await caseSave();
      caseEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };

    const showCaseDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail,
        tags: buildDetailTags('case', row),
        freeRows: buildFreeRows('case', row),
        specList: buildSpecList(row.specs, 'case')
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    /* ---------- 配件（杂项）入库逻辑：无分类筛选，仅型号+详情 ---------- */
    const accCanInput = computed(() => true);
    const accInput = reactive({ name:'', detail:'' });
    const accParts = ref([]);

    const accSave = () => { dataService.saveCat('acc', accParts.value); };
    const accLoad = async () => {
      try{
        const arr = await dataService.loadCat('acc') || [];
        accParts.value = arr.map(p => ({...p, offline: !!p.offline}));
      }
      catch{ accParts.value = []; }
    };

    const accFilteredList = computed(() => accParts.value);

    // 配件入库各分类分页数据
    const pagedFilteredList = computed(() => {
      const start = (inputCurrentPage[activeCategory.value] - 1) * inputPageSize.value;
      return filteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedGpuFilteredList = computed(() => {
      const start = (inputCurrentPage.gpu - 1) * inputPageSize.value;
      return gpuFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedMbFilteredList = computed(() => {
      const start = (inputCurrentPage.mb - 1) * inputPageSize.value;
      return mbFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedRamFilteredList = computed(() => {
      const start = (inputCurrentPage.ram - 1) * inputPageSize.value;
      return ramFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedSsdFilteredList = computed(() => {
      const start = (inputCurrentPage.ssd - 1) * inputPageSize.value;
      return ssdFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedPsuFilteredList = computed(() => {
      const start = (inputCurrentPage.psu - 1) * inputPageSize.value;
      return psuFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedCoolerFilteredList = computed(() => {
      const start = (inputCurrentPage.cooler - 1) * inputPageSize.value;
      return coolerFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedFanFilteredList = computed(() => {
      const start = (inputCurrentPage.fan - 1) * inputPageSize.value;
      return fanFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedCaseFilteredList = computed(() => {
      const start = (inputCurrentPage.case - 1) * inputPageSize.value;
      return caseFilteredList.value.slice(start, start + inputPageSize.value);
    });
    const pagedAccFilteredList = computed(() => {
      const start = (inputCurrentPage.acc - 1) * inputPageSize.value;
      return accFilteredList.value.slice(start, start + inputPageSize.value);
    });

    const addAccPart = async () => {
      if(!accInput.name.trim()){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      accParts.value.push({
        id: Date.now(),
        name: accInput.name.trim(),
        detail: accInput.detail.trim(),
        imgIds: (accInput.imgIds || []).slice(),
        offline: false,
        createdAt: Date.now()
      });
      await accSave();
      accInput.name=''; accInput.detail='';
      accInput.imgIds = [];
      ElementPlus.ElMessage.success('已添加');
    };

    const removeAccPart = (id) => {
      const part = accParts.value.find(p => p.id===id);
      if(!part) return;
      const tip = `确定删除该型号吗？\n型号：${part.name}`;
      ElementPlus.ElMessageBox.confirm(tip, '提示', { type:'warning', lockScroll:false })
        .then(async () => {
          accParts.value = accParts.value.filter(p => p.id!==id);
          await accSave();
          ElementPlus.ElMessage.success('已删除');
        }).catch(() => {});
    };
    const toggleOfflineAccPart = (id) => {
      confirmAndToggleOffline(accParts.value.find(p => p.id===id), accSave);
    };

    // 编辑弹窗
    const accEditDialog = reactive({ visible:false, row:null, data:{}, bareMode:false });
    const editAccPart = (row) => {
      accEditDialog.row = row;
      accEditDialog.data = reactive({
        name: row.name,        detail: row.detail
      });
      markEditOpened(accEditDialog);
    };
    const saveAccEdit = async () => {
      if(!accEditDialog.data.name.trim()){ ElementPlus.ElMessage.warning('型号名称不能为空'); return; }
      const d = accEditDialog.data;
      const row = accEditDialog.row;
      row.name = d.name.trim();
      row.detail = (d.detail || '').trim();
      await accSave();
      accEditDialog.visible = false;
      ElementPlus.ElMessage.success('已更新');
    };

    /* ---------- 10 类编辑弹窗统一的关闭守卫（右上角× / 遮罩 / ESC / 底部取消 共用一套判定） ---------- */
    const beforeCloseEditCpu    = () => guardEditClose(editDialog, saveEdit);
    const beforeCloseEditGpu    = () => guardEditClose(gpuEditDialog, saveGpuEdit);
    const beforeCloseEditMb     = () => guardEditClose(mbEditDialog, saveMbEdit);
    const beforeCloseEditRam    = () => guardEditClose(ramEditDialog, saveRamEdit);
    const beforeCloseEditSsd    = () => guardEditClose(ssdEditDialog, saveSsdEdit);
    const beforeCloseEditPsu    = () => guardEditClose(psuEditDialog, savePsuEdit);
    const beforeCloseEditCooler = () => guardEditClose(coolerEditDialog, saveCoolerEdit);
    const beforeCloseEditFan    = () => guardEditClose(fanEditDialog, saveFanEdit);
    const beforeCloseEditCase   = () => guardEditClose(caseEditDialog, saveCaseEdit);
    const beforeCloseEditAcc    = () => guardEditClose(accEditDialog, saveAccEdit);

    // 详情查看
    const showAccDetail = (row) => {
      detailDialog.data = {
        name: row.name, detail: row.detail, tags: [], freeRows: []
      };
      detailDialog.row = row;
      detailDialog.visible = true;
    };

    // 初始化：配件与其他分类一同在 onMounted 加载
    /* ==================== 配件库管理 ==================== */
    const libActive = ref('all'); // 默认"全部"
    const libKeyword = ref('');
    const libFilterCollapsed = ref(false); // 分类筛选区收缩状态
    const libFilterBare = ref(false);      // 只看裸标入库
    const libFilterIncomplete = ref(false); // 只看未完成详情
    const libPageSize = ref(80);          // 分页大小
    const libCurrentPage = ref(1);         // 当前页
    const libKeywordDebounced = ref('');   // 搜索关键词（防抖后）
    let libKeywordTimer = null;
    // 搜索防抖：输入后 250ms 才真正触发筛选
    watch(libKeyword, (val) => {
      if (libKeywordTimer) clearTimeout(libKeywordTimer);
      libKeywordTimer = setTimeout(() => {
        libKeywordDebounced.value = val;
        libCurrentPage.value = 1; // 搜索变化时回到第一页
      }, 250);
    });

    /* ---------- 第一层：基础参数库（IndexedDB） ---------- */
    const baseDBReady = ref(false);
    // 基础库统计改为基于当前配件库实时计算：新增/编辑/删除/导入后即时反映
    const baseDBStats = computed(() => ({
      cpu: parts.value.length,
      gpu: gpuParts.value.length,
      mb: mbParts.value.length,
      ram: ramParts.value.length,
      ssd: ssdParts.value.length,
      psu: psuParts.value.length,
      cooler: coolerParts.value.length,
      fan: fanParts.value.length,
      case: caseParts.value.length,
      acc: accParts.value.length
    }));
    const baseDBTotal = computed(() =>
      Object.values(baseDBStats.value).reduce((a, b) => a + b, 0)
    );
    const initBaseDB = async () => {
      if (!window.diyBaseDB || !window.diyBaseDB.isAvailable()) {
        console.warn('浏览器不支持 IndexedDB，基础参数库不可用');
        return;
      }
      try {
        await window.diyBaseDB.init();
        baseDBReady.value = true;
      } catch (e) {
        console.error('基础参数库初始化失败:', e);
      }
    };
    // 统计已实时计算，无需另行刷新
    const refreshBaseDBStats = async () => {};

    // 各分类判断"裸标"的关键字段（全部为空则视为裸标）
    const BARE_KEY_FIELDS = {
      cpu: ['brand', 'series'],
      gpu: ['brand', 'series'],
      mb: ['platform', 'socket'],
      ram: ['ddr', 'speed'],
      ssd: ['type'],
      psu: ['watt', 'size'],
      cooler: ['type'],
      fan: ['size'],
      case: ['shape', 'board'],
      acc: []
    };

    // 判断一个配件是否为裸标（关键分类字段全空）
    const isBarePart = (row, catKey) => {
      const fields = BARE_KEY_FIELDS[catKey];
      if(!fields || !fields.length) return false;
      return fields.every(f => !row[f]);
    };

    // 判断一个配件的详情是否未完成（specs 全空或不存在）
    const isIncompleteSpecs = (row) => {
      if(!row.specs) return true;
      return Object.values(row.specs).every(v => v === '' || v == null);
    };

    // 硬件分类列表（含"全部"）
    const libCatList = [
      { key:'all', label:'全部' },
      ...categories
    ];

    // 页面2（数据库管理）独立筛选状态：与页面1（配件入库）完全解耦，互不影响
    const libFormCpu    = reactive({ brand:ALL, series:ALL, gen:ALL, suffixFilter:'' });
    const libGpuForm    = reactive({ brand:ALL, series:ALL, model:ALL, vram:'', power:'' });
    const libMbForm     = reactive({ platform:ALL, socket:ALL, chipset:ALL, size:'', memType:'', ramCount:'', powerLevel:'' });
    const libRamForm    = reactive({ ddr:ALL, speed:ALL, cl:ALL, vendor:'', capacity:'' });
    const libSsdForm    = reactive({ type:ALL, model:ALL, protocol:ALL, gen:ALL, rpm:'', capacity:'', vendor:'' });
    const libPsuForm    = reactive({ watt:'', size:'', vgaPower:[], efficiency:'', cable:'' });
    const libCoolerForm = reactive({ type:ALL, subType:ALL, tower:ALL, waterType:ALL, sockets:[] });
    const libFanForm    = reactive({ size:'', thickness:'', light:'' });
    const libCaseForm   = reactive({ shape:'', board:'', pcie:'', radSize:[], psuSize:'' });

    // 级联选项（基于库管理自己的筛选状态计算）
    const libIsUltra = computed(() => libFormCpu.brand==='Intel' && /^Ultra/.test(libFormCpu.series));
    const libHasGen = computed(() => libFormCpu.brand!==ALL && libFormCpu.series!==ALL && !libIsUltra.value);
    const libAvailableSeries = computed(() =>
      libFormCpu.brand!==ALL ? [ALL, ...(SERIES_MAP[libFormCpu.brand]||[])] : []
    );
    const libAvailableGen = computed(() => {
      if(!libHasGen.value) return [];
      const config = libFormCpu.brand==='AMD' ? AMD_SERIES_CONFIG : INTEL_SERIES_CONFIG;
      const cfg = config[libFormCpu.series];
      return [ALL, ...(cfg ? cfg.gen : [])];
    });
    const libSuffixOptions = computed(() => computeSuffixOptions({
      brand: libFormCpu.brand, series: libFormCpu.series, gen: libFormCpu.gen, isUltra: libIsUltra.value
    }));
    const libGpuAvailableSeries = computed(() =>
      libGpuForm.brand!==ALL ? [ALL, ...(GPU_SERIES_MAP[libGpuForm.brand]||[])] : []
    );
    const libGpuAvailableModels = computed(() =>
      libGpuForm.series!==ALL ? [ALL, ...(GPU_MODEL_MAP[libGpuForm.series]||[])] : []
    );
    const libMbAvailableSockets = computed(() =>
      libMbForm.platform!==ALL ? [ALL, ...(MB_SOCKET_MAP[libMbForm.platform]||[])] : []
    );
    const libMbAvailableChipsets = computed(() =>
      libMbForm.socket!==ALL ? [ALL, ...(MB_CHIPSET_MAP[libMbForm.socket]||[])] : []
    );
    const libRamAvailableSpeeds = computed(() =>
      libRamForm.ddr!==ALL ? [ALL, ...(RAM_SPEED_MAP[libRamForm.ddr]||[])] : []
    );
    const libRamAvailableCls = computed(() =>
      libRamForm.speed!==ALL ? [ALL, ...(RAM_CL_MAP[libRamForm.speed]||[])] : []
    );
    // 单选可取消（库管理通用）：再点一次已选项 → 取消
    const libToggle = (formObj, field, val, e) => {
      if(formObj[field] === val){ e.preventDefault(); formObj[field] = ''; }
    };
    // CPU 后缀（库管理专用）：禁用项不可点，已选项再点取消
    const libToggleSuffix = (opt, e) => {
      if(opt.disabled) return;
      if(libFormCpu.suffixFilter === opt.label){ libFormCpu.suffixFilter = ''; e.preventDefault(); }
    };

    // 页面2级联重置函数（操作库管理自己的筛选状态，不影响页面1）
    // CPU
    const onLibCpuBrandChange = () => { libFormCpu.series=ALL; libFormCpu.gen=ALL; libFormCpu.suffixFilter=''; };
    const onLibCpuSeriesChange = () => { libFormCpu.gen=ALL; libFormCpu.suffixFilter=''; };
    const onLibCpuGenChange = () => { libFormCpu.suffixFilter=''; };
    // GPU
    const onLibGpuBrandChange = () => { libGpuForm.series=ALL; libGpuForm.model=ALL; libGpuForm.vram=''; libGpuForm.power=''; };
    const onLibGpuSeriesChange = () => { libGpuForm.model=ALL; libGpuForm.vram=''; libGpuForm.power=''; };
    const onLibGpuModelChange = () => { libGpuForm.vram=''; libGpuForm.power=''; };
    // 主板
    const onLibMbPlatformChange = () => { libMbForm.socket=ALL; libMbForm.chipset=ALL; libMbForm.size=''; libMbForm.memType=''; libMbForm.ramCount=''; libMbForm.powerLevel=''; };
    const onLibMbSocketChange = () => { libMbForm.chipset=ALL; libMbForm.size=''; libMbForm.memType=''; libMbForm.ramCount=''; libMbForm.powerLevel=''; };
    const onLibMbChipsetChange = () => { libMbForm.size=''; libMbForm.memType=''; libMbForm.ramCount=''; libMbForm.powerLevel=''; };
    // 内存
    const onLibRamDdrChange = () => { libRamForm.speed=ALL; libRamForm.cl=ALL; libRamForm.vendor=''; libRamForm.capacity=''; };
    const onLibRamSpeedChange = () => { libRamForm.cl=ALL; libRamForm.vendor=''; libRamForm.capacity=''; };
    const onLibRamClChange = () => { libRamForm.vendor=''; libRamForm.capacity=''; };
    // 硬盘
    const onLibSsdTypeChange = () => { libSsdForm.model=ALL; libSsdForm.protocol=ALL; libSsdForm.gen=ALL; libSsdForm.rpm=''; libSsdForm.capacity=''; libSsdForm.vendor=''; };
    const onLibSsdModelChange = () => { libSsdForm.protocol=ALL; libSsdForm.gen=ALL; libSsdForm.capacity=''; libSsdForm.vendor=''; };
    const onLibSsdProtocolChange = () => { libSsdForm.gen=ALL; };
    // 容量/原厂何时显示（库管理版本，基于 libSsdForm）
    const libSsdCanShowAttr = computed(() => {
      if(libSsdForm.type !== '固态硬盘') return false;
      if(libSsdForm.model === '2.5寸 SATA SSD') return true;
      if(libSsdForm.model === 'M.2 固态'){
        if(libSsdForm.protocol === 'M.2 SATA') return true;
        if(libSsdForm.protocol === 'M.2 NVMe' && libSsdForm.gen) return true;
      }
      return false;
    });
    // 散热
    const onLibCoolerTypeChange = () => { libCoolerForm.subType=ALL; libCoolerForm.tower=ALL; libCoolerForm.waterType=ALL; libCoolerForm.sockets=[]; };
    const onLibCoolerSubChange = () => { libCoolerForm.tower=ALL; };

    const libCurrentLabel = computed(() => {
      if(libActive.value==='all') return '全部';
      const c = categories.find(x => x.key===libActive.value);
      return c ? c.label : '';
    });

    // 当前类型原始库存（"全部"时合并所有类型并加 catLabel 标签）
    // 优化：使用 lazy 缓存避免每次 computed 重新计算都创建大量新对象
    let libAllCache = null;
    let libAllCacheVersion = -1;
    const libRawData = computed(() => {
      if(libActive.value==='all'){
        // 缓存键：各分类数据的总长度（数据变化时失效）
        const version = parts.value.length + gpuParts.value.length + mbParts.value.length +
          ramParts.value.length + ssdParts.value.length + psuParts.value.length +
          coolerParts.value.length + fanParts.value.length + caseParts.value.length + accParts.value.length;
        if (libAllCache && libAllCacheVersion === version) return libAllCache;
        const map = [
          { key:'cpu', data:parts }, { key:'gpu', data:gpuParts },
          { key:'mb', data:mbParts }, { key:'ram', data:ramParts },
          { key:'ssd', data:ssdParts }, { key:'psu', data:psuParts },
          { key:'cooler', data:coolerParts }, { key:'fan', data:fanParts },
          { key:'case', data:caseParts }, { key:'acc', data:accParts }
        ];
        const labelMap = {};
        categories.forEach(c => labelMap[c.key] = c.label);
        const all = [];
        map.forEach(m => {
          m.data.value.forEach(p => {
            // 直接在原对象上挂载分类标签属性（避免浅拷贝），仅运行时使用不持久化
            if (!p.catKey) { p.catKey = m.key; p.catLabel = labelMap[m.key]; }
            all.push(p);
          });
        });
        libAllCache = all;
        libAllCacheVersion = version;
        return all;
      }
      const map = { cpu:parts, gpu:gpuParts, mb:mbParts, ram:ramParts, ssd:ssdParts,
        psu:psuParts, cooler:coolerParts, fan:fanParts, case:caseParts, acc:accParts };
      return (map[libActive.value] || ref([])).value;
    });

    // 切换硬件大类（筛选状态由各硬件form独立维护，切换时不需重置）
    const switchLibCategory = (key) => {
      libActive.value = key;
      libKeyword.value = '';
    };

    // 筛选+搜索结果：复用页面1各硬件form状态进行级联过滤
    const libList = computed(() => {
      let list = libRawData.value;
      const kw = libKeywordDebounced.value.trim().toLowerCase();
      if(libActive.value === 'all'){
        if(kw) list = list.filter(p => (p.name||'').toLowerCase().includes(kw));
        if(libFilterBare.value) list = list.filter(p => isBarePart(p, p.catKey));
        if(libFilterIncomplete.value) list = list.filter(p => isIncompleteSpecs(p));
        return list;
      }
      // 按硬件类型用库管理自己的筛选状态过滤（与页面1相互独立）
      switch(libActive.value){
        case 'cpu':
          if(libFormCpu.brand!==ALL) list=list.filter(p=>p.brand===libFormCpu.brand);
          if(libFormCpu.series!==ALL) list=list.filter(p=>p.series===libFormCpu.series);
          if(libFormCpu.gen!==ALL) list=list.filter(p=>p.gen===libFormCpu.gen);
          if(libFormCpu.suffixFilter) list=list.filter(p=>p.suffix===libFormCpu.suffixFilter);
          break;
        case 'gpu':
          if(libGpuForm.brand!==ALL) list=list.filter(p=>p.brand===libGpuForm.brand);
          if(libGpuForm.series!==ALL) list=list.filter(p=>p.series===libGpuForm.series);
          if(libGpuForm.model!==ALL) list=list.filter(p=>p.model===libGpuForm.model);
          if(libGpuForm.vram) list=list.filter(p=>p.vram===libGpuForm.vram);
          if(libGpuForm.power) list=list.filter(p=>p.power===libGpuForm.power);
          break;
        case 'mb':
          if(libMbForm.platform!==ALL) list=list.filter(p=>p.platform===libMbForm.platform);
          if(libMbForm.socket!==ALL) list=list.filter(p=>p.socket===libMbForm.socket);
          if(libMbForm.chipset!==ALL) list=list.filter(p=>p.chipset===libMbForm.chipset);
          if(libMbForm.size) list=list.filter(p=>p.size===libMbForm.size);
          if(libMbForm.memType) list=list.filter(p=>p.memType===libMbForm.memType);
          if(libMbForm.ramCount) list=list.filter(p=>p.ramCount===libMbForm.ramCount);
          if(libMbForm.powerLevel) list=list.filter(p=>p.powerLevel===libMbForm.powerLevel);
          break;
        case 'ram':
          if(libRamForm.ddr!==ALL) list=list.filter(p=>p.ddr===libRamForm.ddr);
          if(libRamForm.speed!==ALL) list=list.filter(p=>p.speed===libRamForm.speed);
          if(libRamForm.cl!==ALL) list=list.filter(p=>p.cl===libRamForm.cl);
          if(libRamForm.vendor) list=list.filter(p=>p.vendor===libRamForm.vendor);
          if(libRamForm.capacity) list=list.filter(p=>p.capacity===libRamForm.capacity);
          break;
        case 'ssd':
          if(libSsdForm.type!==ALL) list=list.filter(p=>p.type===libSsdForm.type);
          if(libSsdForm.model!==ALL) list=list.filter(p=>p.model===libSsdForm.model);
          if(libSsdForm.protocol!==ALL) list=list.filter(p=>p.protocol===libSsdForm.protocol);
          if(libSsdForm.gen!==ALL) list=list.filter(p=>p.gen===libSsdForm.gen);
          if(libSsdForm.rpm) list=list.filter(p=>p.rpm===libSsdForm.rpm);
          if(libSsdForm.capacity) list=list.filter(p=>p.capacity===libSsdForm.capacity);
          if(libSsdForm.vendor) list=list.filter(p=>p.vendor===libSsdForm.vendor);
          break;
        case 'psu':
          if(libPsuForm.watt) list=list.filter(p=>p.watt===libPsuForm.watt);
          if(libPsuForm.size) list=list.filter(p=>p.size===libPsuForm.size);
          if(libPsuForm.vgaPower && libPsuForm.vgaPower.length) list=list.filter(p=>libPsuForm.vgaPower.every(v=>(p.vgaPower||[]).includes(v)));
          if(libPsuForm.efficiency) list=list.filter(p=>p.efficiency===libPsuForm.efficiency);
          if(libPsuForm.cable) list=list.filter(p=>p.cable===libPsuForm.cable);
          break;
        case 'cooler':
          if(libCoolerForm.type!==ALL) list=list.filter(p=>p.type===libCoolerForm.type);
          if(libCoolerForm.subType!==ALL) list=list.filter(p=>p.subType===libCoolerForm.subType);
          if(libCoolerForm.tower!==ALL) list=list.filter(p=>p.tower===libCoolerForm.tower);
          if(libCoolerForm.waterType!==ALL) list=list.filter(p=>p.waterType===libCoolerForm.waterType);
          if(libCoolerForm.sockets && libCoolerForm.sockets.length) list=list.filter(p=>libCoolerForm.sockets.every(s=>(p.sockets||[]).includes(s)));
          break;
        case 'fan':
          if(libFanForm.size) list=list.filter(p=>p.size===libFanForm.size);
          if(libFanForm.thickness) list=list.filter(p=>p.thickness===libFanForm.thickness);
          if(libFanForm.light) list=list.filter(p=>p.light===libFanForm.light);
          break;
        case 'case':
          if(libCaseForm.shape) list=list.filter(p=>p.shape===libCaseForm.shape);
          if(libCaseForm.board) list=list.filter(p=>p.board===libCaseForm.board);
          if(libCaseForm.pcie) list=list.filter(p=>p.pcie===libCaseForm.pcie);
          if(libCaseForm.radSize && libCaseForm.radSize.length) list=list.filter(p=>libCaseForm.radSize.every(r=>(p.radSize||[]).includes(r)));
          if(libCaseForm.psuSize) list=list.filter(p=>p.psuSize===libCaseForm.psuSize);
          break;
      }
      if(kw) list = list.filter(p => (p.name||'').toLowerCase().includes(kw));
      if(libFilterBare.value) list = list.filter(p => isBarePart(p, libActive.value));
      if(libFilterIncomplete.value) list = list.filter(p => isIncompleteSpecs(p));
      return list;
    });

    // 统计
    const libStats = computed(() => ({
      count: libList.value.length,
      total: libRawData.value.length
    }));

    // 分页数据：只取当前页，避免一次性渲染上万行 DOM
    const libTotalPages = computed(() => Math.max(1, Math.ceil(libList.value.length / libPageSize.value)));
    const libPagedList = computed(() => {
      const start = (libCurrentPage.value - 1) * libPageSize.value;
      return libList.value.slice(start, start + libPageSize.value);
    });
    // 切换分类或筛选条件时回到第一页
    watch([libActive, libFilterBare, libFilterIncomplete], () => {
      libCurrentPage.value = 1;
    });
    // 各硬件筛选状态（库管理独立副本）变化时也回到第一页
    watch([libFormCpu, libGpuForm, libMbForm, libRamForm, libSsdForm, libPsuForm, libCoolerForm, libFanForm, libCaseForm], () => {
      libCurrentPage.value = 1;
    }, { deep: true });

    // 导出：各分类"分类卡片"顶层字段（label → 条目上的字段名；数组字段在导出时以、合并）
    const LIB_TOP_FIELDS = {
      cpu: [ ['品牌','brand'], ['产品定位','series'], ['代数','gen'], ['后缀','suffix'] ],
      gpu: [ ['品牌','brand'], ['产品定位','series'], ['型号','model'], ['显存','vram'], ['供电接口','power'] ],
      mb: [ ['平台','platform'], ['CPU插槽','socket'], ['芯片组','chipset'], ['版型','size'], ['内存接口','memType'], ['内存数量','ramCount'], ['供电','powerLevel'] ],
      ram: [ ['代数','ddr'], ['频率','speed'], ['CAS CL时序','cl'], ['原厂','vendor'], ['容量','capacity'] ],
      ssd: [ ['种类','type'], ['型号','model'], ['协议','protocol'], ['代数','gen'], ['转速','rpm'], ['容量','capacity'], ['原厂','vendor'] ],
      psu: [ ['额定功率(W)','watt'], ['尺寸','size'], ['显卡供电','vgaPower'], ['转换效率','efficiency'], ['线材类型','cable'] ],
      cooler: [ ['散热','type'], ['风冷类型','subType'], ['塔式类型','tower'], ['水冷类型','waterType'], ['插槽','sockets'] ],
      fan: [ ['尺寸(mm)','size'], ['厚度(mm)','thickness'], ['灯效','light'] ],
      case: [ ['形态','shape'], ['版型支持','board'], ['PCIE挡板','pcie'], ['硬盘位2.5\"','ss25'], ['硬盘位3.5\"','hd35'], ['风冷限高(mm)','coolerHeight'], ['显卡兼容(mm)','gpuLen'], ['冷排支持','radSize'], ['电源兼容','psuSize'] ],
      acc: []
    };

    // 分类卡片 + 详情卡片(SECS) → 一行扁平对象（可写 Excel）
    const libRowToRecord = (row, catKey) => {
      const rec = { '型号名称': row.name || '' };
      const tops = LIB_TOP_FIELDS[catKey] || [];
      tops.forEach(([label, key]) => {
        let v = row && row[key];
        if (Array.isArray(v)) v = v.join('、');
        rec[label] = (v === null || v === undefined) ? '' : String(v);
      });
      const specs = row && row.specs ? row.specs : {};
      // SPECS_LABELS 中散热为「风冷/水冷」分组结构，需展平成 [{key,label}]
      const specCols = [];
      (Array.isArray(SPECS_LABELS[catKey]) ? SPECS_LABELS[catKey] : []).forEach(item => {
        if (item.group) { item.items.forEach(s => specCols.push({ key:s.key, label:s.label })); }
        else specCols.push({ key:item.key, label:item.label });
      });
      specCols.forEach(item => {
        let v = specs[item.key];
        if (Array.isArray(v)) v = v.join('、');
        rec[item.label] = (v === null || v === undefined) ? '' : String(v);
      });
      rec['型号简介'] = row && row.detail ? String(row.detail) : '';
      return rec;
    };

    /* ---------- IndexedDB 状态与管理（v20260922：已收敛为仅 IndexedDB）
       UI 不暴露任何 IndexedDB 控件，保持界面原样。
       dataService.js 启动时自动执行 localStorage → IndexedDB 收敛迁移（一次性），
       此后读写只走 IndexedDB；rebuildIDB 需要时从浏览器控制台手动调用。 ---------- */
    const libExport = (mode = 'current') => {
      let list;
      if (mode === 'all') {
        // 全库：合并所有分类原始数据，不应用任何筛选/搜索
        const map = [
          { key:'cpu', data:parts }, { key:'gpu', data:gpuParts },
          { key:'mb', data:mbParts }, { key:'ram', data:ramParts },
          { key:'ssd', data:ssdParts }, { key:'psu', data:psuParts },
          { key:'cooler', data:coolerParts }, { key:'fan', data:fanParts },
          { key:'case', data:caseParts }, { key:'acc', data:accParts }
        ];
        const labelMap = {};
        categories.forEach(c => labelMap[c.key] = c.label);
        const all = [];
        map.forEach(m => {
          m.data.value.forEach(p => {
            if (!p.catKey) { p.catKey = m.key; p.catLabel = labelMap[m.key]; }
            all.push(p);
          });
        });
        list = all;
      } else {
        list = libList.value;
      }
      if (!list.length) { ElementPlus.ElMessage.warning('当前列表为空，没有可导出的数据'); return; }
      const wsColWidth = (key) => {
        const wide = { '型号名称': 34, '型号简介': 40 };
        const m = { cpu:8, '产品定位':10, '代数':8, '后缀':9, 品牌:8, 型号:10, 显存:12, '供电接口':14,
          平台:8, 'CPU插槽':12, 芯片组:10, 版型:8, '内存接口':10, '内存数量':10, 供电:8,
          形态:8, '版型支持':10, 'PCIE挡板':10, '硬盘位2.5"':10, '硬盘位3.5"':10, '风冷限高(mm)':10,
          '显卡兼容(mm)':10, '冷排支持':10, '电源兼容':10, 散热:8, 频率:10, 容量:10, 尺寸:10 };
        return wide[key] || m[key] || 14;
      };
      const makeSheet = (rows, sheetName) => {
        const headers = Object.keys(rows[0]);
        const aoa = [headers, ...rows.map(r => headers.map(h => r[h]))];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws['!cols'] = headers.map(h => ({ wch: wsColWidth(h) }));
        return { ws, name: sheetName };
      };
      const sheets = [];
      // 多分类（全库 / 列表为"全部"）→ 按分类分 sheet；单选分类 → 单 sheet
      const multiCat = mode === 'all' || libActive.value === 'all' || list.some(p => p.catKey);
      if (multiCat) {
        const byCat = {};
        list.forEach(p => { const k = p.catKey || 'acc'; (byCat[k] = byCat[k] || []).push(p); });
        const catOrder = Object.keys(byCat).sort();
        catOrder.forEach(k => {
          const rows = byCat[k].map(p => libRowToRecord(p, k));
          if (rows.length) sheets.push(makeSheet(rows, catLabelOf(k)));
        });
      } else {
        const k = libActive.value;
        const rows = list.map(p => libRowToRecord(p, k));
        sheets.push(makeSheet(rows, catLabelOf(k)));
      }
      const wb = XLSX.utils.book_new();
      sheets.forEach(s => XLSX.utils.book_append_sheet(wb, s.ws, s.name.slice(0, 31)));
      const stamp = new Date().toISOString().slice(0,10).replace(/-/g,'');
      XLSX.writeFile(wb, `配置库_${stamp}.xlsx`);
      ElementPlus.ElMessage.success(`已导出 ${list.length} 条`);
    };

    // 导出两步：下拉菜单选范围 → 弹窗确认 → 执行导出
    const libExportDropdownRef = ref(null);
    const libExportDdVisible = ref(false);
    const libExportTarget = ref('current');       // all=全部型号；current=当前分类（列表筛选结果）
    const libExportConfirmVisible = ref(false);
    const onLibExportMenu = (cmd) => {
      libExportTarget.value = cmd === 'all' ? 'all' : 'current';
      libExportDropdownRef.value?.handleClose?.();
      libExportDdVisible.value = false;
      const pending = cmd === 'all' ? libStats.value.total : libStats.value.count;
      if(!pending){ ElementPlus.ElMessage.warning('当前列表为空，没有可导出的数据'); return; }
      libExportConfirmVisible.value = true;
    };
    const onLibExportConfirm = () => {
      libExportConfirmVisible.value = false;
      libExport(libExportTarget.value === 'all' ? 'all' : 'current');
    };

    // —— 导入：点「导入 Excel」先弹选择弹窗（直接选择文件 / 下载标准模板 / 下载使用说明）
    // 选中文件后：进度遮罩 → 识别 → 同时弹「错误报告(置顶)」+「识别结果预览(临时表)」→ 点击确认后才写入基础数据库
    const libImportFileInput = ref(null);
    const impChoiceVisible = ref(false);   // 导入入口选择弹窗
    function libTriggerImport(){ impChoiceVisible.value = true; }
    // 选择弹窗内：触发系统文件选择框
    function impPickFile(){ impChoiceVisible.value = false; libImportFileInput.value?.click(); }
    // 选择弹窗内：下载标准模板 / 使用说明（同源文件，a.download 保留原文件名）
    function impDownload(url){ const a = document.createElement('a'); a.href = url; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); }
    function onLibImportChange(e){
      const f = e.target.files[0];
      e.target.value = '';
      if(f) libReadImportFile(f);
    }

    /* ---- 导入模版列位对照（0起；表头顺序必须与「导入模版.xlsx」一致） ----
       name/detail = 型号名称/简介 所在列；top = 分类区字段；spec = 详情区字段；
       num = 数字字段(转 Number)；arr = 数组字段(按、/逗号拆分)；req = 必填列(含name) */
    const IMP_COLS = {
      cpu:    { name:1, detail:6,  top:{2:'brand',3:'series',4:'gen',5:'suffix'},
                spec:{7:'tdp',8:'maxTemp',9:'baseClock',10:'boostClock',11:'cores',12:'threads',13:'l1Cache',14:'l2Cache',15:'l3Cache',16:'maxMemory',17:'memoryType',18:'memoryChannels',19:'igpu'},
                num:{11:'cores',12:'threads'}, arr:{}, req:[1,2,3,4,5] },
      gpu:    { name:1, detail:7,  top:{2:'brand',3:'series',4:'model',5:'vram',6:'power'},
                spec:{8:'coreClock',9:'cudaCores',10:'memClock',11:'memType',12:'memBus',13:'power',14:'size',15:'cooling',16:'lighting',17:'busInterface',18:'outputs',19:'dualBios'},
                num:{9:'cudaCores'}, arr:{6:'power'}, req:[1,2,3,4,5,6] },
      mb:     { name:1, detail:8,  top:{2:'platform',3:'socket',4:'chipset',5:'size',6:'ramCount',7:'powerLevel'},
                spec:{9:'audioChip',10:'lanChip',11:'cpuSupport',12:'memType',13:'maxMemCapacity',14:'maxMemFreq',15:'pcieMax',16:'storagePorts',17:'usbMax',18:'psuPorts',19:'powerPhase',20:'dimensions',21:'maxNetworkSpeed',22:'wifi',23:'lighting',24:'pcieSlots'},
                num:{}, arr:{}, req:[1,2,3,4,5,6] },
      ram:    { name:1, detail:7,  top:{2:'ddr',3:'speed',4:'cl',5:'vendor',6:'capacity'},
                spec:{8:'cooling',9:'lighting',10:'voltage',11:'oc'},
                num:{}, arr:{}, req:[1,2,3,4,6] },
      ssd:    { name:1, detail:9,  top:{2:'type',3:'model',4:'protocol',5:'gen',6:'rpm',7:'capacity',8:'vendor'},
                spec:{10:'size',11:'flashType',12:'cache',13:'readSpeed',14:'writeSpeed',15:'randRead',16:'randWrite',17:'workTemp',18:'storageTemp'},
                num:{}, arr:{}, req:[1,2,3,4,5,6,7] },
      psu:    { name:1, detail:7,  top:{2:'watt',3:'size',4:'vgaPower',5:'efficiency',6:'cable'},
                spec:{8:'size',9:'cpuConnector',10:'hpwr16',11:'hdConnector',12:'pcie62',13:'pfc',14:'intelSpec',15:'peripheralConnector',16:'output12V',17:'lighting'},
                num:{}, arr:{4:'vgaPower'}, req:[1,2,3,4] },
      case:   { name:1, detail:11, top:{2:'shape',3:'board',4:'pcie',5:'radSize',6:'coolerHeight',7:'gpuLen',8:'ss25',9:'hd35',10:'psuSize'},
                spec:{12:'psuCompat',13:'lighting',14:'usbPorts',15:'audioPorts',16:'frontFan',17:'rearFan',18:'sideFan',19:'backFan',20:'bottomFan',21:'size'},
                num:{}, arr:{5:'radSize'}, req:[1,2,3,4,5,6,7,8,9,10] },
      cooler: { name:1, detail:7,  top:{2:'type',3:'subType',4:'tower',5:'waterType',6:'sockets'},
                specAir :{8:'airSize',9:'airFanQty',10:'airFanSize',11:'airRpm',12:'airAirflow',13:'airPressure',14:'airNoise',15:'airHeatPipes',18:'airLighting'},
                specWater:{8:'waterSize',11:'waterRpm',12:'waterAirflow',13:'waterPressure',14:'waterNoise',16:'waterHeadSize',17:'waterPumpRpm',18:'waterLighting'},
                num:{}, arr:{6:'sockets'}, req:[1,2] },
      fan:    { name:1, detail:5,  top:{2:'size',3:'thickness',4:'light'},
                spec:{6:'lighting',7:'power',8:'size',9:'blades',10:'bearing',11:'rpm',12:'airflow',13:'pressure',14:'noise'},
                num:{}, arr:{}, req:[1,2,3] },
      acc:    { name:1, detail:2,  top:{}, spec:{}, num:{}, arr:{}, req:[1] }
    };

    // 分类区固定选项表（key: 分类.字段）。self-fill 框（机箱风冷限高/显卡兼容、硬盘位数、CPU 代数后缀、硬盘型号路线等）不在表中 ⇒ 不校验
    const OPT = Object.values;
    const IMP_OPT = {
      'cpu.brand':    { label:'品牌',     options:Object.keys(SERIES_MAP) },
      'gpu.brand':    { label:'品牌',     options:GPU_BRANDS },
      'gpu.series':   { label:'产品定位', options:OPT(GPU_SERIES_MAP).flat() },
      'gpu.model':    { label:'型号',     options:OPT(GPU_MODEL_MAP).flat() },
      'gpu.vram':     { label:'显存',     options:GPU_VRAM_OPTIONS },
      'gpu.power':    { label:'供电接口', options:GPU_POWER_OPTIONS },
      'mb.platform':  { label:'平台',     options:MB_PLATFORMS },
      'mb.socket':    { label:'CPU插槽',  options:OPT(MB_SOCKET_MAP).flat() },
      'mb.chipset':   { label:'芯片组',   options:OPT(MB_CHIPSET_MAP).flat() },
      'mb.size':      { label:'版型',     options:MB_SIZE_OPTIONS },
      'mb.ramCount':  { label:'内存数量', options:MB_RAM_OPTIONS },
      'mb.powerLevel':{ label:'供电',     options:MB_POWER_LEVELS },
      'ram.ddr':      { label:'代数',     options:RAM_DDR },
      'ram.speed':    { label:'频率',     options:OPT(RAM_SPEED_MAP).flat() },
      'ram.cl':       { label:'时序',     options:OPT(RAM_CL_MAP).flat() },
      'ram.vendor':   { label:'原厂',     options:RAM_VENDOR_OPTIONS },
      'ram.capacity': { label:'容量',     options:RAM_CAPACITY_OPTIONS },
      'ssd.type':     { label:'种类',     options:SSD_TYPES },
      'ssd.protocol': { label:'协议',     options:M2_PROTOCOLS },
      'ssd.gen':      { label:'代数',     options:NVME_GENS },
      'ssd.rpm':      { label:'转速',     options:HDD_RPM_OPTIONS },
      'ssd.capacity': { label:'容量',     options:SSD_CAPACITY_OPTIONS.concat(HDD_CAPACITY_OPTIONS) },
      'ssd.vendor':   { label:'原厂',     options:SSD_VENDOR_OPTIONS.concat(HDD_VENDOR_OPTIONS) },
      'psu.watt':     { label:'额定功率', options:PSU_WATT_OPTIONS },
      'psu.size':     { label:'尺寸',     options:PSU_SIZE_OPTIONS },
      'psu.vgaPower': { label:'显卡供电', options:PSU_VGA_POWER_OPTIONS },
      'psu.efficiency':{ label:'转换效率', options:PSU_EFFICIENCY_OPTIONS },
      'psu.cable':    { label:'线材类型', options:PSU_CABLE_OPTIONS },
      'case.shape':   { label:'形态',     options:CASE_SHAPE_OPTIONS },
      'case.board':   { label:'版型支持', options:CASE_BOARD_OPTIONS },
      'case.pcie':    { label:'PCIE挡板', options:CASE_PCIE_OPTIONS },
      'case.radSize': { label:'冷排支持', options:CASE_RAD_OPTIONS },
      'case.psuSize': { label:'电源兼容', options:PSU_SIZE_OPTIONS },
      'cooler.type':  { label:'散热',     options:COOLER_TYPES },
      'cooler.subType':{ label:'风冷类型', options:AIR_SUB_TYPES.concat(TOWER_SUB_TYPES) },
      'cooler.tower': { label:'塔式类型', options:TOWER_SUB_TYPES },
      'cooler.waterType':{ label:'水冷类型', options:WATER_TYPES },
      'cooler.sockets':{ label:'插槽',    options:COOLER_SOCKET_OPTIONS },
      'fan.size':     { label:'尺寸',     options:FAN_SIZE_OPTIONS },
      'fan.thickness':{ label:'厚度',     options:FAN_THICKNESS_OPTIONS },
      'fan.light':    { label:'灯效',     options:FAN_LIGHT_OPTIONS }
    };
    // 宽松归一化：小写、全角→半角、去空白、×/x/* 统一
    const impNorm = s => String(s).toLowerCase()
      .replace(/[\uFF01-\uFF5E]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/[\s\u3000]+/g, '')
      .replace(/[×x*※]/g, 'x');
    // 宽松匹配：全等 或 值包含某选项（容忍多余文字），须唯一，成功返回选项标准值
    const impMatchOpt = (val, options) => {
      const nv = impNorm(val);
      if(!nv) return '';
      const hit = options.find(o => impNorm(o) === nv);
      if(hit) return hit;
      const hits = options.filter(o => nv.includes(impNorm(o)));
      return hits.length === 1 ? hits[0] : '';
    };
    // 硬盘树状层级（种类→型号→协议→代数）动态必填：返回必填列号（0起，不含型号名称列）
    const impSsdReq = gv => {
      if(impMatchOpt(String(gv(2)||''), SSD_TYPES) === '机械硬盘') return [2, 6, 7]; // 种类+转速+容量
      const req = [2, 3, 7]; // 种类+型号+容量
      if(impMatchOpt(String(gv(3)||''), SSD_MODELS) === 'M.2 固态'){
        req.push(4); // 协议
        if(impMatchOpt(String(gv(4)||''), M2_PROTOCOLS) === 'M.2 NVMe') req.push(5); // 代数
      }
      return req;
    };
    // 硬盘树状层级清理：机械硬盘行移除固态字段，2.5寸SSD移除协议/代数，M.2 SATA移除代数
    const impSsdPrune = entry => {
      const t = impMatchOpt(String(entry.type||''), SSD_TYPES);
      if(t === '机械硬盘'){ delete entry.model; delete entry.protocol; delete entry.gen; return; }
      delete entry.rpm;
      const m = impMatchOpt(String(entry.model||''), SSD_MODELS);
      if(m === '2.5寸 SATA SSD'){ delete entry.protocol; delete entry.gen; }
      else if(m === 'M.2 固态' && impMatchOpt(String(entry.protocol||''), M2_PROTOCOLS) === 'M.2 SATA'){ delete entry.gen; }
      // M.2 NVMe：保留 model/protocol/gen
    };

    // 导入相关状态：进度遮罩 / 结果预览(临时) / 错误报告
    const impProgressVisible = ref(false);
    const impProgress = ref(0);
    const impProgressText = ref('');
    const impResultVisible = ref(false);
    const impResultRows = ref([]);   // [{catKey, ...entry}] 识别成功待确认的条目
    const impErrorVisible = ref(false);
    const impErrors = ref([]);       // [{catKey, name, reason}]
    const catLabelOfImp = (key) => { const c = categories.find(x=>x.key===key); return c ? c.label : ''; };
    const impSplit = v => String(v||'').split(/[、，,／/]+/).map(s=>s.trim()).filter(Boolean);
    const impEditMap = {
      cpu:editPart, gpu:editGpuPart, mb:editMbPart, ram:editRamPart,
      ssd:editSsdPart, psu:editPsuPart, cooler:editCoolerPart,
      fan:editFanPart, case:editCasePart, acc:editAccPart
    };
    // 结果预览：编辑（复用该分类的正常编辑弹窗，仅改内存中的对象，未入库前不会误写库）
    const impEditRow = (row) => { const fn = impEditMap[row.catKey]; if(fn) fn(row); };
    // 结果预览：删除该行
    const impRemoveRow = (idx) => { impResultRows.value.splice(idx, 1); };
    // 放弃本次导入（清空暂存）
    const impCancelResult = () => { impResultVisible.value = false; impResultRows.value = []; };
    // 确认：真正写入基础数据库（走各分类 save → dataService 只写 IndexedDB）
    const impConfirmImport = async () => {
      const rows = impResultRows.value;
      if(!rows.length){ impResultVisible.value = false; return; }
      const byCat = {};
      let seq = 0;
      rows.forEach(en => { (byCat[en.catKey] = byCat[en.catKey] || []).push(en); });
      for (const catKey of Object.keys(byCat)) {
        const rec = libSaver[catKey];
        if(!rec) continue;
        byCat[catKey].forEach(en => { en.id = Date.now() + (seq++); delete en.catKey; });
        rec.list.value.push(...byCat[catKey]);
        await rec.save();
      }
      impResultVisible.value = false;
      impResultRows.value = [];
      ElementPlus.ElMessage.success(`已写入基础数据库 ${rows.length} 条`);
    };
    // 错误报告：关闭
    const impCloseError = () => { impErrorVisible.value = false; };
    // 错误报告：下载错误表格（仅两列：硬件分类 + 型号名称）
    const impDownloadErrors = () => {
      if(!window.XLSX || !impErrors.value.length) return;
      const aoa = [['硬件分类','型号名称']];
      impErrors.value.forEach(e => aoa.push([catLabelOfImp(e.catKey), e.name || '']));
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '导入错误');
      XLSX.writeFile(wb, '导入错误列表.xlsx');
    };

    function libReadImportFile(f){
      const reader = new FileReader();
      reader.onload = ev => {
        try{
          if(!window.XLSX){ ElementPlus.ElMessage.warning('缺少表格解析库，无法导入'); return; }
          const wb = XLSX.read(new Uint8Array(ev.target.result), {type:'array'});
          const labelToKey = {};
          categories.forEach(c => labelToKey[c.label] = c.key);
          (async () => {
            // 进度遮罩：识别期间用户被锁定等待
            impProgressVisible.value = true;
            impProgress.value = 0;
            impProgressText.value = '正在读取文件...';
            await new Promise(r => setTimeout(r, 40));
            const total = wb.SheetNames.length;
            const valid = [];   // 识别成功 → 预览
            const errors = [];  // 异常 → 错误报告
            for(let i=0;i<total;i++){
              const name = wb.SheetNames[i];
              impProgressText.value = '正在识别「' + name + '」分类...';
              impProgress.value = Math.round(i/total*100);
              await new Promise(r => setTimeout(r, 40));
              const ws = wb.Sheets[name];
              if(!ws){ errors.push({catKey:'', name:name||'(未知)', reason:'工作表无法读取'}); continue; }
              const rows = XLSX.utils.sheet_to_json(ws, {header:1, defval:''});
              if(!rows.length) continue;
              const catKey = labelToKey[String(name).trim()] || null;
              if(!catKey){ errors.push({catKey:'', name:(name||'(未知)'), reason:'表名不是已知分类，该表整体忽略'}); continue; }
              const col = IMP_COLS[catKey];
              for(let r=1;r<rows.length;r++){
                const arr = rows[r];
                if(!arr || arr.every(v=>v==null||String(v).trim()==='')) continue; // 整行空：忽略
                const gv = idx => (arr[idx]===undefined||arr[idx]===null) ? '' : String(arr[idx]).trim();
                const nameVal = gv(col.name);
                // 必填校验（分类区必填列，型号名称单独判断；硬盘按树状层级动态必填，其他分类用固定必填列）
                const reqList = (catKey==='ssd') ? impSsdReq(gv) : col.req;
                const missingList = [];
                reqList.forEach(idx => { if(idx===1) return; if(!gv(idx)) missingList.push((IMP_OPT[catKey+'.'+col.top[idx]]||{}).label||col.top[idx]); });
                if(!nameVal){ errors.push({catKey, name:'(无型号名称)', reason:'缺少型号名称'}); continue; }
                if(missingList.length){ errors.push({catKey, name:nameVal, reason:'缺少必填：' + missingList.join('/')}); continue; }
                const entry = { catKey, id:0, name:nameVal, detail:gv(col.detail), offline:false, specs:{}, createdAt:Date.now() };
                Object.keys(col.top).forEach(idx => { const k=col.top[idx]; let v=gv(+idx); if(v!=='' && col.arr && col.arr[k]) v=impSplit(v); entry[k]=v; });
                // 硬盘树状层级：移除当前分支不适用字段（如机械硬盘行剔除协议/代数）
                if(catKey==='ssd'){ impSsdPrune(entry); }
                // 分类区固定选项校验（宽松匹配；不在 IMP_OPT 中的自填框字段不校验）
                const optBad = [];
                Object.keys(col.top).forEach(idx => {
                  const k = col.top[idx];
                  const rule = IMP_OPT[catKey + '.' + k];
                  if(!rule) return;
                  const v = entry[k];
                  if(v === '' || v === undefined || v === null) return;
                  // 兜底多选：值含分隔符(/ 、 ，)时先拆分再逐项校验（col.arr 字段在上一步已拆，不受影响）
                  const pv = (typeof v === 'string' && /[、，,／/]/.test(v)) ? impSplit(v) : v;
                  const vals = Array.isArray(pv) ? pv : [pv];
                  const ok = [], bad = [];
                  vals.forEach(x => { const m = impMatchOpt(x, rule.options); m ? ok.push(m) : bad.push(x); });
                  if(bad.length){ optBad.push(rule.label + '「' + vals.join('、') + '」不是合法选项'); }
                  else { entry[k] = Array.isArray(pv) ? ok : ok[0]; }
                });
                if(optBad.length){ errors.push({catKey, name:nameVal, reason:'分类区：' + optBad.join('；')}); continue; }
                // 散热：根据「散热」列取值决定用风冷字段集还是水冷字段集
                let specMap = col.spec || {};
                if(catKey==='cooler'){
                  const t = String(entry.type||'');
                  specMap = (t.includes('水') && !t.includes('风')) ? col.specWater : col.specAir;
                  if(t.includes('水') && !t.includes('风')){
                    if(!entry.waterType){ errors.push({catKey, name:nameVal, reason:'水冷缺少「水冷类型」'}); continue; }
                  } else {
                    if(!entry.tower){ errors.push({catKey, name:nameVal, reason:'风冷缺少「塔式类型」'}); continue; }
                  }
                }
                Object.keys(specMap).forEach(idx => { const k=specMap[idx]; const v=gv(+idx); if(v!=='') entry.specs[k]=v; });
                // 数字字段转 Number
                Object.keys(col.num).forEach(k => { const v=entry.specs[k]; if(v!==undefined && /^\d+(\.\d+)?$/.test(v)) entry.specs[k]=Number(v); });
                valid.push(entry);
              }
            }
            impProgressVisible.value = false;
            impResultRows.value = valid;
            impErrors.value = errors;
            // 识别完成后弹窗展示：有有效数据 → 结果预览；有异常 → 错误报告(置顶优先可见)
            if(valid.length){ impResultVisible.value = true; }
            if(errors.length){ impErrorVisible.value = true; }
            if(valid.length){
              ElementPlus.ElMessage.success(`识别完成：成功 ${valid.length} 条` + (errors.length?`，异常 ${errors.length} 条，请查看错误报告`:'，确认后写入基础数据库'));
            } else {
              ElementPlus.ElMessage.warning(errors.length ? '识别完成：全部条目均有异常，请查看错误报告' : '文件中没有可识别的数据');
            }
          })();
        }catch(err){ console.error(err); ElementPlus.ElMessage.error('文件解析失败，请确认格式与导入模版一致'); }
      };
      reader.readAsArrayBuffer(f);
    }
    // 分类 → 数组引用与存储函数（供导入写入）
    const libSaver = {
      cpu:{ list:parts, save }, gpu:{ list:gpuParts, save:gpuSave },
      mb:{ list:mbParts, save:mbSave }, ram:{ list:ramParts, save:ramSave },
      ssd:{ list:ssdParts, save:ssdSave }, psu:{ list:psuParts, save:psuSave },
      cooler:{ list:coolerParts, save:coolerSave }, fan:{ list:fanParts, save:fanSave },
      case:{ list:caseParts, save:caseSave }, acc:{ list:accParts, save:accSave }
    };

    // 详情查看（直接复用各硬件的 showXxxDetail 函数）
    const showLibDetail = (row) => {
      const catKey = libActive.value==='all' ? row.catKey : libActive.value;
      const detailMap = {
        cpu:showDetail, gpu:showGpuDetail, mb:showMbDetail, ram:showRamDetail,
        ssd:showSsdDetail, psu:showPsuDetail, cooler:showCoolerDetail,
        fan:showFanDetail, case:showCaseDetail, acc:showAccDetail
      };
      const fn = detailMap[catKey];
      if(fn) fn(row);
      // 记下当前型号，详情弹窗底部只做图片预览（上传/删除在「编辑」里）
      detailDialog.row = row;
      detailDialog.catKey = catKey;
    };

    // 详情弹窗关闭：清掉型号上下文（图片预览由 PartImageEditor 组件自行释放）
    const onDetailClosed = () => {
      detailDialog.row = null;
      detailDialog.catKey = '';
    };

    // 按 id 反查硬件分类（详情可能从任意入口打开，用于定位图片）
    const catKeyOfPart = (row) => {
      if (!row || row.id == null) return '';
      if (row.catKey) return row.catKey;
      const map = {
        cpu:parts, gpu:gpuParts, mb:mbParts, ram:ramParts, ssd:ssdParts,
        psu:psuParts, cooler:coolerParts, fan:fanParts, case:caseParts, acc:accParts
      };
      for (const k of Object.keys(map)) {
        if ((map[k].value || []).some(p => p && p.id === row.id)) return k;
      }
      return '';
    };

    // 清理孤儿图片：型号被删除后，它名下的图片记录一并清掉，避免图片表越积越大
    const cleanOrphanImages = async () => {
      if (!window.diyBaseDB || typeof window.diyBaseDB.getAllImages !== 'function') return;
      try {
        const all = await window.diyBaseDB.getAllImages();
        if (!Array.isArray(all) || !all.length) return;
        const used = new Set();
        let totalParts = 0;
        Object.keys(libSaver).forEach(k => {
          const list = (libSaver[k].list && libSaver[k].list.value) || [];
          totalParts += list.length;
          list.forEach(p => { if (Array.isArray(p.imgIds)) p.imgIds.forEach(id => used.add(id)); });
        });
        // 海报底图不在型号的 imgIds 里，但它同样存在这张图片表：
        // 必须一并算作"在用"，否则删任意型号都会把海报底图清掉（海报变空白）
        try {
          const doc = JSON.parse(localStorage.getItem('diy_poster_doc_v1') || 'null');
          if (doc) {
            ['promo', 'detail'].forEach(t => {
              const id = doc[t] && doc[t].bg;
              if (id) used.add(id);
            });
          }
        } catch (e) {}
        // 数据还没加载完时不做清理，避免把有效图片当孤儿删掉
        if (!totalParts) return;
        let removed = 0;
        for (const rec of all) {
          if (!used.has(rec.id)) {
            try { await window.diyBaseDB.deleteImage(rec.id); removed++; } catch (e) {}
          }
        }
        if (removed) console.log('[图片] 已清理孤儿图片', removed, '张');
      } catch (e) { console.warn('[图片] 清理失败:', e); }
    };

    // 删除配件（统一入口，根据硬件类型调用对应 remove）
    const removeLibPart = (row) => {
      const catKey = libActive.value==='all' ? row.catKey : libActive.value;
      const removeMap = {
        cpu:removePart, gpu:removeGpuPart, mb:removeMbPart, ram:removeRamPart,
        ssd:removeSsdPart, psu:removePsuPart, cooler:removeCoolerPart,
        fan:removeFanPart, case:removeCasePart, acc:removeAccPart
      };
      const fn = removeMap[catKey];
      if(fn) fn(row.id);
      // 删除确认是异步弹窗：稍等再清理孤儿图片，用户若取消则图片仍被引用、不会被误删
      setTimeout(() => { cleanOrphanImages(); }, 1200);
    };
    const toggleOfflineLibPart = (row) => {
      const catKey = libActive.value==='all' ? row.catKey : libActive.value;
      const toggleMap = {
        cpu:toggleOfflinePart, gpu:toggleOfflineGpuPart, mb:toggleOfflineMbPart, ram:toggleOfflineRamPart,
        ssd:toggleOfflineSsdPart, psu:toggleOfflinePsuPart, cooler:toggleOfflineCoolerPart,
        fan:toggleOfflineFanPart, case:toggleOfflineCasePart, acc:toggleOfflineAccPart
      };
      const fn = toggleMap[catKey];
      if(fn) fn(row.id);
    };

    // 编辑配件（统一入口：弹窗已全局化，直接调用对应编辑函数）
    const editLibPart = (row) => {
      const catKey = libActive.value==='all' ? row.catKey : libActive.value;
      const editMap = {
        cpu:editPart, gpu:editGpuPart, mb:editMbPart, ram:editRamPart,
        ssd:editSsdPart, psu:editPsuPart, cooler:editCoolerPart,
        fan:editFanPart, case:editCasePart, acc:editAccPart
      };
      const fn = editMap[catKey];
      if(fn) fn(row);
    };

    /* ---------- DIY选配工作台 ---------- */
    const DIY_BUILD_KEY = 'diy_workstation_build';
    const DIY_TITLE_KEY = 'diy_workstation_title';
    // 工作台卡片标题（存入 localStorage）
    const diyTitle = ref(localStorage.getItem(DIY_TITLE_KEY) || '配机');
    const titleEditing = ref(false);        // 标题是否处于就地编辑状态
    const titleInputEl = ref(null);
    const titleDraft = ref('');      // 编辑中的草稿：输入框 v-model 绑它，避免 Vue 把输入值重置回 diyTitle
    const fitTitleInput = () => {
      const el = titleInputEl.value;
      if(!el) return;
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    };
    const startTitleEdit = () => {
      if(titleEditing.value) return;
      titleDraft.value = String(diyTitle.value || '');
      titleEditing.value = true;
      requestAnimationFrame(() => { if(titleInputEl.value) { titleInputEl.value.focus(); titleInputEl.value.select(); fitTitleInput(); } });
    };
    const commitTitleEdit = () => {
      if(!titleEditing.value) return;
      const v = String(titleDraft.value || '').trim();
      diyTitle.value = v || '配机';
      try { localStorage.setItem(DIY_TITLE_KEY, diyTitle.value); } catch (e) {}
      titleEditing.value = false;
    };
    const cancelTitleEdit = () => { titleEditing.value = false; };
    /* 小计行标签（倒数第二行左侧格子）：内容超宽自动换行（1行→2行→3行…）；达到最大高度上限后
       逐级缩小字号，保证全部内容都能完整显示 */
    const SUBTOTAL_FS_BASE = 18; // 初始字号（与 CSS 的 .diy-subtotal .diy-inline-input 一致）
    const SUBTOTAL_MAX_H   = 78; // 最大显示高度（≈3行），超过后开始缩字
    const SUBTOTAL_MIN_FS  = 12; // 缩字下限
    const subtotalLabelTextarea = ref(null);
    const fitSubtotalLabel = () => {
      const el = subtotalLabelTextarea.value;
      if(!el) return;
      // 基准字号取用户设置值（若有），否则用默认 18px；内容过多时仍逐级缩小保证完整显示
      const base = Math.min(Math.max(8, Number(diyFontMap['subtotal_lab']) || SUBTOTAL_FS_BASE), 80);
      el.style.height = 'auto';
      el.style.fontSize = base + 'px';
      let h = el.scrollHeight;
      if(h > SUBTOTAL_MAX_H){
        let fs = base;
        while(fs > SUBTOTAL_MIN_FS && h > SUBTOTAL_MAX_H){
          fs -= 1;
          el.style.fontSize = fs + 'px';
          el.style.height = 'auto';
          h = el.scrollHeight;
        }
      }
      el.style.height = Math.min(h, SUBTOTAL_MAX_H) + 'px';
    };
    // DIY工作台只展示9大硬件，不含"配件"杂项分类
    const diySlots = [
      { key:'cpu',     label:'CPU' },
      { key:'gpu',     label:'显卡' },
      { key:'mb',      label:'主板' },
      { key:'ram',     label:'内存' },
      { key:'ssd',     label:'硬盘' },
      { key:'psu',     label:'电源' },
      { key:'case',    label:'机箱' },
      { key:'cooler',  label:'散热' },
      { key:'fan',     label:'风扇' }
    ];
    // 风扇下新增4行自定义行（无配件库关联，完全用户自主填写）
    const diyCustomSlots = [
      { key:'custom1', label:'' },
      { key:'custom2', label:'' },
      { key:'custom3', label:'' },
      { key:'custom4', label:'' }
    ];
    // DIY_CELLS：工作台所有可编辑单元格的坐标映射（行 × 列，按行优先展开）
    //   9 固定槽 × 3 列：[名称, 数量, 价格]  → idx 0..26
    //   4 自定义槽 × 4 列：[标签, 名称, 数量, 价格] → idx 27..42
    //   小计/合计行各 1 个可编辑标签格 → idx 43..44
    const DIY_CELLS = [];
    diySlots.forEach((s, r) => {
      DIY_CELLS.push({ row:r, col:0, rowKind:'fixed',    key:s.key, field:'name',  colsInRow:3 });
      DIY_CELLS.push({ row:r, col:1, rowKind:'fixed',    key:s.key, field:'qty',   colsInRow:3 });
      DIY_CELLS.push({ row:r, col:2, rowKind:'fixed',    key:s.key, field:'price', colsInRow:3 });
    });
    diyCustomSlots.forEach((s, i) => {
      const r = 9 + i;
      DIY_CELLS.push({ row:r, col:0, rowKind:'custom', key:s.key, field:'label', colsInRow:4 });
      DIY_CELLS.push({ row:r, col:1, rowKind:'custom', key:s.key, field:'name',  colsInRow:4 });
      DIY_CELLS.push({ row:r, col:2, rowKind:'custom', key:s.key, field:'qty',   colsInRow:4 });
      DIY_CELLS.push({ row:r, col:3, rowKind:'custom', key:s.key, field:'price', colsInRow:4 });
    });
    DIY_CELLS.push({ row:13, col:0, rowKind:'subtotal', key:'__subtotal', field:'name', colsInRow:1 });
    DIY_CELLS.push({ row:14, col:0, rowKind:'total',    key:'__total',    field:'name', colsInRow:1 });
    /* ---------- 自定义行格式（报价表行顺序） ----------
     * diyRowOrder：13 行（9 固定 + 4 自定义）的 key 顺序数组，存自定义顺序；
     * diyDisplayRows：按该顺序生成的渲染行元数据（携带每个单元格的固有 idx，选中/导航坐标不变）
     * 开启"自定义格式"（设置在 DIY 设置卡片内）后可在迷你表格中拖拽调序 */
    const DIY_ORDER_KEY      = 'diy_workstation_row_order';
    const DIY_FORMAT_ENABLED_KEY = 'diy_workstation_format_enabled';
    const bootStartTime = performance.now();   // 启动加载遮罩可见起点（用于保证最少展示时长）
    const defaultDiyRowOrder = () => [...diySlots.map(s => s.key), ...diyCustomSlots.map(c => c.key)];
    const diyRowOrder = ref(defaultDiyRowOrder());
    const diyFormatEnabled = ref(localStorage.getItem(DIY_FORMAT_ENABLED_KEY) === '1');
    // 自定义格式开关即时缓存：切换后立刻写入 localStorage，刷新不丢
    watch(diyFormatEnabled, (v) => { localStorage.setItem(DIY_FORMAT_ENABLED_KEY, v ? '1' : '0'); });
    /* ---------- DIY 卡片逐格文本颜色（每个文本框可单独配色 + 历史复用） ----------
     * 颜色存 localStorage map：{ 目标key: 色值 }，缺省/空值 = 该格用默认色；
     * 选色即实时生效（界面 + 导出图片），并自动记入历史栏（最近 8 个）方便复用 */
    const DIY_COLOR_PRESETS = ['#1F2430','#2563EB','#EF4444','#10B981','#F59E0B','#8B5CF6'];
    const DIY_COLORS_KEY = 'diy_workstation_cell_colors';
    const DIY_COLOR_HISTORY_KEY = 'diy_workstation_color_history';
    const DIY_COLOR_LEGACY_KEY = 'diy_workstation_text_color';
    const DIY_BG_COLORS_KEY = 'diy_workstation_cell_bg_colors';
    const DIY_BG_COLOR_HISTORY_KEY = 'diy_workstation_bg_color_history';
    const DIY_SEL_COLOR_KEY = 'diy_workstation_selection_color';
    // 可调色目标清单（分组：整卡 / 表头 / 各硬件行 / 自定义行 / 小计 / 合计）
    const DIY_COLOR_TARGETS = (() => {
      const T = [];
      T.push({ group:'整卡', key:'title', label:'大标题' });
      T.push({ group:'整卡', key:'priceTag', label:'右上角已选计数' });
      T.push({ group:'表头', key:'th0', label:'硬件' });
      T.push({ group:'整卡', key:'time', label:'时间表' });
      T.push({ group:'表头', key:'th1', label:'型号名称' });
      T.push({ group:'表头', key:'th2', label:'数量' });
      T.push({ group:'表头', key:'th3', label:'参考价格' });
      diySlots.forEach(s => {
        T.push({ group:s.label + ' 行', key:s.key + '_cat', label:'分类' });
        T.push({ group:s.label + ' 行', key:s.key + '_name', label:'型号' });
        T.push({ group:s.label + ' 行', key:s.key + '_qty', label:'数量' });
        T.push({ group:s.label + ' 行', key:s.key + '_price', label:'价格' });
      });
      diyCustomSlots.forEach((c, i) => {
        const g = '自定义行 ' + (i + 1);
        T.push({ group:g, key:c.key + '_label', label:'标签' });
        T.push({ group:g, key:c.key + '_name', label:'型号' });
        T.push({ group:g, key:c.key + '_qty', label:'数量' });
        T.push({ group:g, key:c.key + '_price', label:'价格' });
      });
      T.push({ group:'小计行', key:'subtotal_lab', label:'备注文字' });
      T.push({ group:'小计行', key:'subtotal_amt', label:'杂项金额' });
      T.push({ group:'合计行', key:'total_lab', label:'备注文字' });
      T.push({ group:'合计行', key:'total_amt', label:'合计金额' });
      return T;
    })();
    const loadDiyColors = () => {
      let map = {};
      try { const raw = localStorage.getItem(DIY_COLORS_KEY); if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') map = p; } } catch (e) {}
      // 旧版单色迁移：若新表无任何设置且存在旧值，用旧值铺满所有目标（保留原效果）
      if (!Object.keys(map).length) {
        const legacy = localStorage.getItem(DIY_COLOR_LEGACY_KEY);
        if (legacy) { DIY_COLOR_TARGETS.forEach(t => { map[t.key] = legacy; }); try { localStorage.removeItem(DIY_COLOR_LEGACY_KEY); } catch (e) {} }
      }
      return map;
    };
    const diyColorMap = reactive(loadDiyColors());
    const saveDiyColors = () => { try { localStorage.setItem(DIY_COLORS_KEY, JSON.stringify(diyColorMap)); } catch (e) {} };
    const diyColorAny = computed(() => Object.keys(diyColorMap).length > 0);
    const loadDiyColorHistory = () => {
      try { const a = JSON.parse(localStorage.getItem(DIY_COLOR_HISTORY_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string' && x) : []; } catch (e) { return []; }
    };
    const diyColorHistory = ref(loadDiyColorHistory());
    const pushDiyColorHistory = (c) => {
      if (!c) return;
      const arr = diyColorHistory.value.filter(x => x !== c);
      arr.unshift(c);
      diyColorHistory.value = arr.slice(0, 20);
      try { localStorage.setItem(DIY_COLOR_HISTORY_KEY, JSON.stringify(diyColorHistory.value)); } catch (e) {}
    };
    const loadDiyBgColorHistory = () => {
      try { const a = JSON.parse(localStorage.getItem(DIY_BG_COLOR_HISTORY_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string' && x) : []; } catch (e) { return []; }
    };
    const diyBgColorHistory = ref(loadDiyBgColorHistory());
    const pushDiyBgColorHistory = (c) => {
      if (!c) return;
      const arr = diyBgColorHistory.value.filter(x => x !== c);
      arr.unshift(c);
      diyBgColorHistory.value = arr.slice(0, 20);
      try { localStorage.setItem(DIY_BG_COLOR_HISTORY_KEY, JSON.stringify(diyBgColorHistory.value)); } catch (e) {}
    };
    // 历史栏按当前画笔模式展示（文字/底色各自独立缓存）
    const diyActiveHistory = computed(() => diyPaintTarget.value === 'bg' ? diyBgColorHistory.value : diyColorHistory.value);
    /* ---------- 染色模式：先选一个颜色 → 再点迷你报价卡的文字格子即可上色 ---------- */
    const diyBrushColor = ref('');            // 当前画笔颜色（'' = 未开启染色模式）
    const diyPaintActive = computed(() => !!diyBrushColor.value);
    const pickDiyBrushColor = (c) => {
      diyBrushFont.value = null;   // 进入染色时退出字号模式
      // 选中框模式：选色即应用（不需要染色/点格子），且不进入染色模式（不出现十字光标）
      if (diyPaintTarget.value === 'sel') { pickDiySelColor(c || ''); return; }
      diyBrushColor.value = c || '';
    };
    const exitDiyPaint = () => { diyBrushColor.value = ''; };
    // 染色模式下全局光标变「十字+圆圈」准星：一眼确认染色状态，也便于瞄准要染的文本
    watch(diyPaintActive, (v) => { document.body.classList.toggle('diy-paint-mode', v); });
    // 迷你卡格子点击：染色模式写入画笔颜色；字号模式写入该格字号
    const paintDiyCell = (key) => {
      // 字号模式优先：点格子写入/恢复该格字号，不退出，可连续设置多处
      if (diyFontActive.value && key) {
        if (diyBrushFont.value === 'reset') delete diyFontMap[key];
        else diyFontMap[key] = diyBrushFont.value;
        saveDiyFonts();
        return;
      }
      if (!diyPaintActive.value || !key) return;
      if (diyPaintTarget.value === 'sel') { pickDiySelColor(diyBrushColor.value); return; }
      if (diyPaintTarget.value === 'bg') { diyBgColorMap[key] = diyBrushColor.value; saveDiyBgColors(); pushDiyBgColorHistory(diyBrushColor.value); }
      else { diyColorMap[key] = diyBrushColor.value; saveDiyColors(); pushDiyColorHistory(diyBrushColor.value); }
    };
    // 恢复默认：文字颜色 / 格子底色 分开清空（确认后）
    const clearDiyTextColors = () => {
      if (!diyColorAny.value) return;
      ElementPlus.ElMessageBox.confirm('确定清除 DIY 卡片上所有已设置的文字颜色吗？', '清除全部文字颜色', { type:'warning', lockScroll:false })
        .then(() => { Object.keys(diyColorMap).forEach(k => delete diyColorMap[k]); saveDiyColors(); ElementPlus.ElMessage.success('已清除全部文字颜色'); })
        .catch(() => {});
    };
    const clearDiyBgColors = () => {
      if (!diyBgColorAny.value) return;
      ElementPlus.ElMessageBox.confirm('确定清除 DIY 卡片上所有已设置的格子底色（含整卡背景）吗？', '清除全部格子底色', { type:'warning', lockScroll:false })
        .then(() => { Object.keys(diyBgColorMap).forEach(k => delete diyBgColorMap[k]); saveDiyBgColors(); ElementPlus.ElMessage.success('已清除全部格子底色'); })
        .catch(() => {});
    };
    /* ---------- DIY 卡片逐格字号：每个文本框可单独调整大小 ----------
     * 复用颜色设置的「目标 key」体系，字号存 localStorage map：{ 目标key: 像素 }，
     * 未设置 = 该格用默认字号。选一个字号（或「默认」恢复）→ 点迷你报价卡的格子即应用。
     * 剥离窗口加载同一份页面、读同一份 localStorage，字号自动与主界面一致。 */
    const DIY_FONTS_KEY = 'diy_workstation_cell_fonts';
    const DIY_FONT_PRESETS = [17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39];
    const loadDiyFonts = () => {
      try { const raw = localStorage.getItem(DIY_FONTS_KEY); if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') return p; } } catch (e) {}
      return {};
    };
    const diyFontMap = reactive(loadDiyFonts());
    const saveDiyFonts = () => { try { localStorage.setItem(DIY_FONTS_KEY, JSON.stringify(diyFontMap)); } catch (e) {} };
    const diyFontAny = computed(() => Object.keys(diyFontMap).length > 0);
    // 小计行备注字号变化时重新做多行自适应（内容长时会按新字号重新缩字，主/剥离窗口同步生效）
    watch(() => diyFontMap['subtotal_lab'], () => { try { nextTick(fitSubtotalLabel); } catch (e) {} });
    // 字号工具：diyBrushFont 为 null=未激活；数字=待应用字号；'reset'=待恢复默认
    const diyBrushFont = ref(null);
    const diyFontActive = computed(() => diyBrushFont.value !== null);
    const pickDiyBrushFont = (n) => { diyBrushColor.value = ''; diyBrushFont.value = n; };
    const exitDiyFont = () => { diyBrushFont.value = null; };
    // 自定义字号输入：支持手动输入任意字号（8~80px），回车或失焦即生效
    const diyFontCustom = ref('');
    const applyDiyFontCustom = () => {
      const raw = String(diyFontCustom.value).trim();
      if (!raw) { diyFontCustom.value = ''; return; }
      const n = Math.round(Number(raw));
      if (!isFinite(n) || n < 8 || n > 80) {
        ElementPlus.ElMessage.warning('请输入 8~80 之间的整数');
        diyFontCustom.value = '';
        return;
      }
      pickDiyBrushFont(n);
    };
    // 字号模式下迷你报价卡高亮提示（区别于染色的蓝边）
    watch(diyFontActive, (v) => { document.body.classList.toggle('diy-font-mode', v); });
    // 应用到元素：td span 纯文本直接 font-size；内部 input/textarea 通过 --cell-fs 变量同步字号
    const diyFontOf = (key) => { const f = diyFontMap[key]; return f ? { fontSize: f + 'px', '--cell-fs': f + 'px' } : {}; };
    /* 迷你报价卡是主卡的等比例缩影：字号按比例缩小显示，
     * 避免同字号在主卡占比小、迷你卡却显得巨大（缩放比取 0.7，与列宽缩小比例一致） */
    const DIY_MINI_FONT_SCALE = 0.7;
    const diyMiniFontOf = (key) => {
      const f = diyFontMap[key];
      if (!f) return {};
      const m = Math.max(10, Math.round(f * DIY_MINI_FONT_SCALE));
      return { fontSize: m + 'px', '--cell-fs': m + 'px' };
    };
    const clearDiyFonts = () => {
      if (!diyFontAny.value) return;
      ElementPlus.ElMessageBox.confirm('确定清除 DIY 卡片上所有已设置的字号，恢复为默认大小吗？', '恢复全部字号', { type:'warning', lockScroll:false })
        .then(() => { Object.keys(diyFontMap).forEach(k => delete diyFontMap[k]); saveDiyFonts(); ElementPlus.ElMessage.success('已恢复全部字号'); })
        .catch(() => {});
    };
    /* ---------- 颜色设置 / 字号设置 各自收纳折叠区块 ----------
     * 每个设置一个展开按钮，可分别收起避免设置面板信息杂乱；状态存本地，重启保持 */
    const DIY_COLOR_OPEN_KEY = 'diy_workstation_color_collapse_open';
    const diyColorOpen = ref(localStorage.getItem(DIY_COLOR_OPEN_KEY) !== '0');
    const toggleDiyColorOpen = () => {
      diyColorOpen.value = !diyColorOpen.value;
      try { localStorage.setItem(DIY_COLOR_OPEN_KEY, diyColorOpen.value ? '1' : '0'); } catch (e) {}
      exitDiyPaint();   // 点击颜色设置展开按钮：立即退出染色状态
    };
    const DIY_FONT_OPEN_KEY = 'diy_workstation_font_collapse_open';
    const diyFontOpen = ref(localStorage.getItem(DIY_FONT_OPEN_KEY) !== '0');
    const toggleDiyFontOpen = () => {
      diyFontOpen.value = !diyFontOpen.value;
      try { localStorage.setItem(DIY_FONT_OPEN_KEY, diyFontOpen.value ? '1' : '0'); } catch (e) {}
      exitDiyFont();    // 点击字号设置展开按钮：立即退出字号状态
    };
    // 进入染色模式时自动展开颜色区；进入字号模式时自动展开字号区，避免提示与取消按钮被藏住
    watch(diyPaintActive, (v) => { if (v) diyColorOpen.value = true; });
    watch(diyFontActive, (v) => { if (v) diyFontOpen.value = true; });
    /* 屏幕吸管（EyeDropper API，可从屏幕任意位置取色）。
     * 注意：系统吸管开启时会接管全部鼠标/键盘事件，左右键都会被当作"取色"，
     * 网页无法拦截，只有按 ESC 键才能取消。 */
    const diyEyeOk = computed(() => !!(window && window.EyeDropper));
    const pickDiyScreenColor = async () => {
      if (!window || !window.EyeDropper) { ElementPlus.ElMessage.warning('当前浏览器不支持屏幕取色，请使用 Chrome / Edge'); return; }
      ElementPlus.ElMessage({ message:'吸管已开启：把光标移到目标颜色处，左键即可取色；按 ESC 键取消', type:'info', duration:2800 });
      try { const d = new window.EyeDropper(); const r = await d.open(); pickDiyBrushColor(r.sRGBHex); }
      catch (e) { /* 按 ESC 取消 */ }
    };
    // 模板辅助：普通格直接上色；型号输入格需同时喂 --cell-c 变量给内部输入框
    const diyColorOf = (key) => { const c = diyColorMap[key]; return c ? { color: c } : {}; };
    const diyNameColorOf = (key) => { const c = diyColorMap[key]; return c ? { color: c, '--cell-c': c } : {}; };
    /* ---------- 备份 / 恢复：把个人缓存打包成 .diybak，可转给他人并导入 ---------- */
    const DIY_BACKUP_KEYS = {
      diy: [
        'diy_workstation_title',
        'diy_workstation_row_order',
        'diy_workstation_format_enabled',
        'diy_workstation_cell_colors',
        'diy_workstation_cell_fonts',
        'diy_workstation_color_collapse_open',
        'diy_workstation_font_collapse_open',
        'diy_workstation_color_history',
        'diy_workstation_bg_color_history',
        'diy_workstation_cell_bg_colors',
        'diy_workstation_misc',
        'diy_workstation_misc_enabled',
        'diy_aux_external',
        'diy_time_enabled',
        'diy_time_mode',
        'diy_workstation_floor_zero',
        'diy_workstation_compat_visible',
        'diy_workstation_detail_visible',
        'diy_workstation_build',
        'diy_workstation_text_color',
        'diy_workstation_selection_color',
        'diy_pc_presets'
      ],
      verify: ['diy_quote_pending', 'diy_merchant_quotes']
    };
    const DIY_BASE_KEYS = ['diy_cpu_parts','diy_gpu_parts','diy_mb_parts','diy_ram_parts','diy_ssd_parts','diy_psu_parts','diy_case_parts','diy_cooler_parts','diy_fan_parts','diy_acc_parts'];
    const backupDialogVisible = ref(false);
    const backupExportSel = ref(['base','verify','diy']);
    const backupImportSel = ref(['base','verify','diy']);

    const backupFileInput = ref(null);
    const openBackupDialog = () => { backupDialogVisible.value = true; };
    /* ---------- 型号图片随备份一起走：图片本体在 IndexedDB 的 images 表，打包时转 base64 塞进 .diybak ---------- */
    const blobToBase64 = (blob) => new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => {
        const s = String(fr.result || '');
        const i = s.indexOf(',');
        resolve(i >= 0 ? s.slice(i + 1) : s);
      };
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(blob);
    });
    const base64ToBlob = (b64, mime) => {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new Blob([bytes], { type: mime || 'image/webp' });
    };
    // 只打包被型号引用到的图片（孤儿记录不进备份，避免文件虚胖）
    const collectImgIds = (base) => {
      const set = new Set();
      Object.keys(base || {}).forEach(k => {
        const arr = base[k];
        if (!Array.isArray(arr)) return;
        arr.forEach(p => {
          if (p && Array.isArray(p.imgIds)) p.imgIds.forEach(id => { if (id != null) set.add(String(id)); });
        });
      });
      return Array.from(set);
    };
    // 导出：DIY build 剔除 型号名称(name)/数量(qty)/价格(price) 三列（分类 label/id 与备注保留）
    const sanitizeDiyBuildForBackup = (raw) => {
      const out = {};
      if (!raw || typeof raw !== 'object') return out;
      Object.keys(raw).forEach(k => {
        const v = raw[k];
        if (!v || typeof v !== 'object') { out[k] = v; return; }
        if (k === '__subtotalLabel' || k === '__totalLabel') { out[k] = v; return; }
        // 行对象：只保留 id/label（去掉 name/qty/price）
        const row = { id: v.id != null ? v.id : null };
        if (v.label != null) row.label = v.label;
        out[k] = row;
      });
      return out;
    };
    const exportBackup = async () => {
      const pack = { app:'diy-pc-tool', ver:2, exportedAt:new Date().toISOString(), sections:{} };
      let imgCount = 0;
      if (backupExportSel.value.includes('base')) {
        const base = {};
        // ① 先从小抽屉（localStorage）拿一份，快但可能不全
        DIY_BASE_KEYS.forEach(k => { try { const raw = localStorage.getItem(k); if (raw) { try { base[k] = JSON.parse(raw); } catch (e) { base[k] = raw; } } } catch (e) {} });
        // ② 再用大仓库（IndexedDB）覆盖：基础库以它为准，避免"小抽屉没写进去的那几类"漏出备份
        if (window.diyBaseDB && window.dataService && dataService.isIDBReady()) {
          try {
            for (const cat of (window.dataService.CAT_KEYS || [])) {
              const sk = (window.dataService.STORAGE_KEYS || {})[cat];
              if (!sk) continue;
              const arr = await window.diyBaseDB.getAll(cat);
              if (Array.isArray(arr) && arr.length) base[sk] = arr;
            }
          } catch (e) { console.warn('[备份] 大仓库读取失败，已退回小抽屉数据:', e); }
        }
        pack.sections.base = base;
        // 型号图片：图片本体不在 localStorage，需单独从 IndexedDB 取出来转 base64 一并打包
        try {
          const ids = collectImgIds(base);
          if (ids.length && window.diyBaseDB && typeof window.diyBaseDB.getImagesByIds === 'function') {
            const recs = await window.diyBaseDB.getImagesByIds(ids);
            const imgs = [];
            for (const r of (recs || [])) {
              if (!r || !r.blob) continue;
              imgs.push({
                id: r.id,
                w: r.w || 0,
                h: r.h || 0,
                createdAt: r.createdAt || 0,
                mime: r.blob.type || 'image/webp',
                data: await blobToBase64(r.blob)
              });
            }
            if (imgs.length) { pack.sections.images = imgs; imgCount = imgs.length; }
          }
        } catch (e) { console.warn('[备份] 图片打包失败:', e); }
      }
      if (backupExportSel.value.includes('verify')) {
        const v = {};
        DIY_BACKUP_KEYS.verify.forEach(k => { try { const raw = localStorage.getItem(k); if (raw) { v[k] = JSON.parse(raw); } } catch (e) {} });
        pack.sections.verify = v;
      }
      if (backupExportSel.value.includes('diy')) {
        const d = {};
        DIY_BACKUP_KEYS.diy.forEach(k => {
          try {
            const raw = localStorage.getItem(k);
            if (!raw) return;
            let val; try { val = JSON.parse(raw); } catch (e) { val = raw; }
            if (k === 'diy_workstation_build') val = sanitizeDiyBuildForBackup(val);
            d[k] = val;
          } catch (e) {}
        });
        pack.sections.diy = d;
      }
      const json = JSON.stringify(pack, null, 2);
      const fname = 'diy备份_' + new Date().toISOString().slice(0,10) + '.diybak';
      const blob = new Blob([json], { type:'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = fname; document.body.appendChild(a); a.click();
      URL.revokeObjectURL(url); document.body.removeChild(a);
      ElementPlus.ElMessage.success('备份已导出：' + fname + (imgCount ? `（含 ${imgCount} 张型号图片）` : ''));
    };
    const pickBackupFile = () => { if (backupFileInput.value) backupFileInput.value.click(); };
    const onBackupFileChange = (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = ''; // 允许重复选同一文件
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let pack = null;
        try { pack = JSON.parse(String(reader.result || '')); } catch (err) { ElementPlus.ElMessage.error('文件不是有效的 .diybak 备份文件'); return; }
        if (!pack || pack.app !== 'diy-pc-tool' || !pack.sections) { ElementPlus.ElMessage.error('无法识别该备份文件'); return; }
        const sel = [];
        if (pack.sections.base) sel.push('base');
        if (pack.sections.verify) sel.push('verify');
        if (pack.sections.diy) sel.push('diy');
        backupImportSel.value = sel;
        const packImages = (Array.isArray(pack.sections.images) ? pack.sections.images : []).filter(im => im && im.id && im.data);

        ElementPlus.ElMessageBox.confirm(
          '检测到备份文件包含：' + (sel.includes('base') ? '基础数据库 ' : '') + (sel.includes('verify') ? '表单校对缓存 ' : '') + (sel.includes('diy') ? 'DIY设置' : '') +
          (packImages.length ? `型号图片 ${packImages.length} 张` : '') + '。\n确定要恢复吗？（会覆盖本机的对应缓存）',
          '恢复备份', { type:'warning', lockScroll:false, confirmButtonText:'恢复', cancelButtonText:'取消' }
        ).then(async () => {
          let restored = 0;
          let imgRestored = 0;
          const failed = [];
          if (backupImportSel.value.includes('base') && pack.sections.base) {
            // 备份里的键名 → 分类（diy_mb_parts → mb），用来同步写进大仓库
            const keyToCat = {};
            const SK = (window.dataService && window.dataService.STORAGE_KEYS) || {};
            Object.keys(SK).forEach(cat => { keyToCat[SK[cat]] = cat; });
            for (const k of DIY_BASE_KEYS) {
              const v = pack.sections.base[k];
              if (v == null) continue;
              const arr = Array.isArray(v) ? v : null;
              try {
                localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
                restored++;
              } catch (err) {
                failed.push(k.replace('diy_', '').replace('_parts', '') + '（本机存储空间不足）');
                continue;
              }
              // 同步写进大仓库：基础库以它为准，只写小抽屉会让页面刷新后又读到旧副本
              const cat = keyToCat[k];
              if (cat && arr && window.diyBaseDB && window.dataService && dataService.isIDBReady()) {
                try { await window.diyBaseDB.bulkUpsert(cat, arr); }
                catch (err) { failed.push(k.replace('diy_', '').replace('_parts', '') + '（数据库写入失败）'); }
              }
            }
            // 型号图片：写回 IndexedDB 的 images 表，id 原样保留才能对上型号里的 imgIds
            if (packImages.length && window.diyBaseDB && typeof window.diyBaseDB.putImageRecord === 'function') {
              for (const im of packImages) {
                try {
                  await window.diyBaseDB.putImageRecord({
                    id: im.id,
                    blob: base64ToBlob(im.data, im.mime),
                    w: im.w,
                    h: im.h,
                    createdAt: im.createdAt
                  });
                  imgRestored++;
                } catch (err) { console.warn('[恢复] 图片写入失败:', im.id, err); }
              }
            }
          }
          if (backupImportSel.value.includes('verify') && pack.sections.verify) {
            DIY_BACKUP_KEYS.verify.forEach(k => { if (pack.sections.verify[k] != null) { localStorage.setItem(k, JSON.stringify(pack.sections.verify[k])); restored++; } });
          }
          if (backupImportSel.value.includes('diy') && pack.sections.diy) {
            DIY_BACKUP_KEYS.diy.forEach(k => {
              if (pack.sections.diy[k] == null) return;
              let v = pack.sections.diy[k];
              if (k === 'diy_workstation_build' && backupImportSel.value.includes('base')) {
                // DIY build 导入时保留收到文件的完整内容（不含 name/qty/price 本来就是导出的）
              }
              localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
              restored++;
            });
          }
          const imgMsg = imgRestored ? `，包含 ${imgRestored} 张型号图片` : '';
          if (packImages.length && !backupImportSel.value.includes('base')) {
            ElementPlus.ElMessage.warning('未勾选「恢复基础数据库」，型号图片一并跳过');
          }
          if (failed.length) {
            ElementPlus.ElMessageBox.alert(
              '以下内容没能写入，请先关闭其它窗口再试：<br>' + failed.join('<br>'),
              '部分恢复失败', { type:'error', dangerouslyUseHTMLString:true }
            );
          } else {
            ElementPlus.ElMessage.success(`恢复完成，共写入 ${restored} 项${imgMsg}，即将刷新`);
          }
          setTimeout(() => { window.location.reload(); }, failed.length ? 2500 : 900);
        }).catch(() => {});
      };
      reader.readAsText(file);
    };
    /* ---------- 格子底色：与文字颜色同一套画笔，顶部切换涂「文字」还是「底色」 ---------- */
    const loadDiyBgColors = () => {
      try { const m = JSON.parse(localStorage.getItem(DIY_BG_COLORS_KEY) || '{}'); return m && typeof m === 'object' ? m : {}; } catch (e) { return {}; }
    };
    const diyBgColorMap = reactive(loadDiyBgColors());
    const saveDiyBgColors = () => { try { localStorage.setItem(DIY_BG_COLORS_KEY, JSON.stringify(diyBgColorMap)); } catch (e) {} };
    const diyBgColorAny = computed(() => Object.keys(diyBgColorMap).length > 0);
    const diyPaintTarget = ref('text');   // 'text'=涂文字颜色 / 'bg'=涂格子底色
    const diySelColor = ref(localStorage.getItem(DIY_SEL_COLOR_KEY) || ''); // 选中框颜色（''=默认蓝）
    const applyDiySelColor = () => {
      const root = document.documentElement;
      if (diySelColor.value) {
        root.style.setProperty('--diy-sel-color', diySelColor.value);
        root.style.setProperty('--diy-sel-bg', diySelColor.value + '22'); // 12% 透明度的浅底色
      } else {
        root.style.removeProperty('--diy-sel-color');
        root.style.removeProperty('--diy-sel-bg');
      }
    };
    applyDiySelColor();
    const saveDiySelColor = () => { try { localStorage.setItem(DIY_SEL_COLOR_KEY, diySelColor.value); } catch (e) {} };
    const diySelColorAny = computed(() => !!diySelColor.value);
    const pickDiySelColor = (c) => { diySelColor.value = c || ''; saveDiySelColor(); applyDiySelColor(); if (c) ElementPlus.ElMessage.success(c + ' 已应用为选中框颜色'); };
    const pickDiyPaintTarget = (t) => { diyPaintTarget.value = (t === 'sel') ? 'sel' : ((t === 'bg') ? 'bg' : 'text'); };
    // 模板辅助：格子底色（主卡输入格内层输入框透明，td 底色可直接透出）
    const diyBgColorOf = (key) => { const c = diyBgColorMap[key]; return c ? { 'background-color': c } : {}; };
    // 已保存的自定义顺序始终读回（无论开关是否开启；关闭时只是不应用，保留值供下次开启使用）
    const applySavedDiyRowOrder = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(DIY_ORDER_KEY) || 'null');
        if (Array.isArray(saved) && saved.length) diyRowOrder.value = saved;
      } catch (e) {}
    };
    applySavedDiyRowOrder();
    const diyDisplayRows = computed(() => {
      const defKeys = defaultDiyRowOrder();
      // 未开启"自定义格式"时始终按原始默认排版；开启后才应用拖好的自定义顺序
      const order = diyFormatEnabled.value && diyRowOrder.value.length ? diyRowOrder.value : defKeys;
      const seen = new Set();
      const pushRow = (kind, idx) => {
        if (kind === 'fixed') {
          seen.add(diySlots[idx].key);
          return { key:diySlots[idx].key, kind:'fixed', label:diySlots[idx].label,
                   nameIdx: idx*3+0, qtyIdx: idx*3+1, priceIdx: idx*3+2 };
        }
        seen.add(diyCustomSlots[idx].key);
        return { key:diyCustomSlots[idx].key, kind:'custom',
                 labelIdx: 27+idx*4+0, nameIdx: 27+idx*4+1, qtyIdx: 27+idx*4+2, priceIdx: 27+idx*4+3 };
      };
      const rows = [];
      order.forEach(k => {
        if (seen.has(k)) return;
        const si = diySlots.findIndex(s => s.key === k);
        if (si >= 0) { rows.push(pushRow('fixed', si)); return; }
        const ci = diyCustomSlots.findIndex(c => c.key === k);
        if (ci >= 0) rows.push(pushRow('custom', ci));
      });
      defKeys.forEach(k => { if (!seen.has(k)) {
        const si = diySlots.findIndex(s => s.key === k);
        if (si >= 0) rows.push(pushRow('fixed', si));
        else rows.push(pushRow('custom', diyCustomSlots.findIndex(c => c.key === k)));
      }});
      return rows;
    });
    // 鼠标式实时拖拽排序（手机图标式）：拖动时行实时跟手换位，不依赖 HTML5 DnD
    const diyDragKey     = ref(null);   // 正在拖动的行 key
    const diyDragOverKey = ref(null);   // 鼠标当前悬停的行 key
    const diyDragPos     = ref('after');// 插入方向：before=上方 / after=下方
    let diyDragGhost  = null;           // 跟随鼠标的浮动行预览
    let diyGhostW = 0, diyGhostH = 0;   // ghost 的宽高（中心跟随鼠标用）
    let diyDragActive = false;          // 移动阈值内尚未激活
    let diyLastDrop   = '';             // 上次落点签名（防抖动/防重复重排）
    const diyRowEls = () => {
      const tb = document.querySelector('.diy-order-sheet tbody');
      return tb ? Array.from(tb.querySelectorAll('tr.diy-order-dragrow')) : [];
    };
    // 生成跟随鼠标的半透明浮动行（与主表同款表格样式）
    const buildDiyDragGhost = () => {
      const src = diyRowEls().find(r => r.getAttribute('data-key') === diyDragKey.value);
      if(!src) return null;
      const g = document.createElement('table');
      g.className = 'diy-table diy-order-table diy-drag-ghost';
      diyGhostW = src.offsetWidth || 300;
      diyGhostH = src.offsetHeight || 45;
      g.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:' + diyGhostW + 'px;';
      const tb = document.createElement('tbody');
      tb.insertAdjacentHTML('afterbegin', src.outerHTML);
      const trId = tb.firstElementChild;
      trId.classList.remove('dragging', 'drag-over-before', 'drag-over-after');
      g.appendChild(tb);
      document.body.appendChild(g);
      return g;
    };
    const onDiyRowPointerDown = (key, e) => {
      if(e.button !== undefined && e.button !== 0) return;   // 仅左键
      if(!diyFormatEnabled.value) return;   // 未开启自定义格式时，迷你卡仅作预览禁止拖拽
      if(diyPaintActive.value) return;      // 染色模式下禁止拖拽，点击格子改为染色
      diyDragKey.value = key;
      diyDragPos.value = 'after';
      diyDragOverKey.value = null;
      diyLastDrop = '';
      document.addEventListener('pointermove', onDiyRowPointerMove);
      document.addEventListener('pointerup', onDiyRowPointerUp);
      document.addEventListener('pointercancel', onDiyRowPointerUp);
    };
    const onDiyRowPointerMove = (e) => {
      if(!diyDragKey.value) return;
      if(!diyDragActive){  // 第一次移动时生成浮动行并开始跟随鼠标
        diyDragActive = true;
        diyDragGhost = buildDiyDragGhost();
      }
      if(diyDragGhost){    // 行中心跟随鼠标（手机图标手感），不偏不跑
        diyDragGhost.style.left = (e.clientX - diyGhostW / 2) + 'px';
        diyDragGhost.style.top  = (e.clientY - diyGhostH / 2) + 'px';
      }
      // 计算鼠标正下方目标行 + 插入方向（上半=插入上方，下半=插入下方）
      let overKey = null, before = true;
      for(const el of diyRowEls()){
        const rc = el.getBoundingClientRect();
        if(e.clientY >= rc.top && e.clientY <= rc.bottom){
          overKey = el.getAttribute('data-key');
          before = e.clientY < rc.top + rc.height / 2;
          break;
        }
      }
      diyDragOverKey.value = overKey;
      diyDragPos.value = before ? 'before' : 'after';
      if(!overKey) return;
      // 实时重排：落点变化时立即把源行插入新位置（手机图标式动态换位）
      const arr = diyRowOrder.value.slice();
      const from = arr.indexOf(diyDragKey.value);
      const over = arr.indexOf(overKey);
      if(from < 0 || over < 0) return;
      const sign = from + '|' + over + '|' + (before ? 1 : 0);
      if(sign === diyLastDrop) return;
      diyLastDrop = sign;
      const [k] = arr.splice(from, 1);
      let t = over;
      if(from < over) t = over - 1;    // 源行在目标上方：删除后目标索引前移
      if(!before) t = t + 1;           // 插到目标行下方
      t = Math.max(0, Math.min(arr.length, t));
      arr.splice(t, 0, k);
      diyRowOrder.value = arr;
    };
    const onDiyRowPointerUp = () => {
      document.removeEventListener('pointermove', onDiyRowPointerMove);
      document.removeEventListener('pointerup', onDiyRowPointerUp);
      document.removeEventListener('pointercancel', onDiyRowPointerUp);
      if(diyDragGhost){ try{ diyDragGhost.remove(); }catch(_){} diyDragGhost = null; }
      if(diyDragKey.value) saveDiyRowOrder();   // 结束后持久化，刷新不丢
      diyDragKey.value = null; diyDragOverKey.value = null; diyDragPos.value = 'after';
      diyDragActive = false; diyLastDrop = '';
    };
    const saveDiyRowOrder = () => { localStorage.setItem(DIY_ORDER_KEY, JSON.stringify(diyRowOrder.value)); };
    const restoreDiyRowOrder = () => { diyRowOrder.value = defaultDiyRowOrder(); saveDiyRowOrder(); };
    const diySelectedIdx = ref(null);   // 当前选中的单元格索引（null=未选中）
    const diyEditing    = ref(false);   // 选中态下是否进入文本编辑
    const diyWorkstationEl = ref(null); // 工作台容器DOM引用（tabindex持有焦点）
    // 根据索引取对应单元格里的实际输入元素（el-autocomplete 是 input.el-input__inner；普通 input/textarea 直接取）
    const getDiyCellInputEl = (idx) => {
      const cell = DIY_CELLS[idx];
      if(!cell) return null;
      const td = document.querySelector(`[data-diy-cell="${idx}"]`);
      if(!td) return null;
      // el-autocomplete 下有 .el-input__inner；普通 <input>/<textarea> 直接取
      return td.querySelector('.el-input__inner') || td.querySelector('input, textarea');
    };
    const isDiyCellSelected = (idx) => diySelectedIdx.value === idx;
    const isDiyCellEditing  = (idx) => diySelectedIdx.value === idx && diyEditing.value;
    const diyBuild = reactive({});
    const diySearch = reactive({}); // 每行的搜索文本

    const diyPartSourceMap = {
      cpu: () => parts.value,
      gpu: () => gpuParts.value,
      mb: () => mbParts.value,
      ram: () => ramParts.value,
      ssd: () => ssdParts.value,
      psu: () => psuParts.value,
      cooler: () => coolerParts.value,
      fan: () => fanParts.value,
      case: () => caseParts.value,
      acc: () => accParts.value
    };

    // 确保行的 reactive 条目存在（label/name/qty/price 都可直接读写 / v-model）
    // 固定槽与自定义槽通用：数量/价格列在“未选型号(显示0)”时也可直接编辑，故先确保对象存在
    const ensureDiyEntry = (key) => {
      if(!diyBuild[key]){
        diyBuild[key] = { id:null, label:'', name:'', qty:0, price:0 };
      }
    };
    // 兼容旧引用（自定义槽专用别名）
    const ensureCustomSlot = ensureDiyEntry;
    // 启动时先确保 4 个自定义槽都已初始化（模板 v-model 直读 diyBuild[cslot.key].label，不会触发 onDiyCustomLabelInput）
    diyCustomSlots.forEach(c => ensureCustomSlot(c.key));
    const loadDiyBuild = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(DIY_BUILD_KEY)) || {};
        diySlots.forEach(s => {
          ensureDiyEntry(s.key);
          const r = raw[s.key];
          // 有型号，或未选型号但填过数量/价格（“显示0”可直接编辑）的行都加载
          if(r && (r.name || Number(r.qty) || Number(r.price))){
            diyBuild[s.key] = Object.assign({ id:null, label:'', name:'', qty:0, price:0 }, r);
            if(diyBuild[s.key].name) diySearch[s.key] = diyBuild[s.key].name; // 回填搜索框
          }
        });
        // 加载3行自定义行（label/name 都按最后输入）
        diyCustomSlots.forEach(c => {
          const r = raw[c.key];
          ensureCustomSlot(c.key);
          if(r){
            diyBuild[c.key].label = r.label != null ? r.label : '';
            diyBuild[c.key].name  = r.name  != null ? r.name  : '';
            diyBuild[c.key].qty   = r.qty   != null ? r.qty   : 0;
            diyBuild[c.key].price = r.price != null ? r.price : 0;
            diySearch[c.key] = diyBuild[c.key].name; // 回填搜索框
          }
        });
        // 小计/合计备注标签（完全按用户最后输入，无默认回退）
        diyBuild.__subtotalLabel = raw.__subtotalLabel != null ? raw.__subtotalLabel : '';
        diyBuild.__totalLabel = raw.__totalLabel != null ? raw.__totalLabel : '';
      } catch {
        diyCustomSlots.forEach(c => ensureCustomSlot(c.key));
        diyBuild.__subtotalLabel = '';
        diyBuild.__totalLabel = '';
      }
    };
    const saveDiyBuild = () => {
      const data = {};
      diySlots.forEach(s => {
        if(diyBuild[s.key]) data[s.key] = diyBuild[s.key];
      });
      // 保存3行自定义行
      diyCustomSlots.forEach(c => {
        if(diyBuild[c.key]) data[c.key] = {
          label: diyBuild[c.key].label || '',
          name:  diyBuild[c.key].name  || '',
          qty:   diyBuild[c.key].qty   != null ? diyBuild[c.key].qty : 0,
          price: diyBuild[c.key].price != null ? diyBuild[c.key].price : 0,
          id:    diyBuild[c.key].id || null
        };
      });
      // 小计/合计备注（完全按用户最后输入，无默认回退）
      data.__subtotalLabel = diyBuild.__subtotalLabel != null ? diyBuild.__subtotalLabel : '';
      data.__totalLabel = diyBuild.__totalLabel != null ? diyBuild.__totalLabel : '';
      localStorage.setItem(DIY_BUILD_KEY, JSON.stringify(data));
    };
    const clearDiyBuild = () => {
      ElementPlus.ElMessageBox.confirm('确认清除此套配置吗？', '提示', {
        confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
      }).then(() => {
        diySlots.forEach(s => {
          if(diyBuild[s.key]){ diyBuild[s.key].id = null; diyBuild[s.key].name = ''; diyBuild[s.key].qty = 0; diyBuild[s.key].price = 0; }
          diySearch[s.key] = '';
        });
        // 同步清空 4 行自定义行（倒数3-6行）：标签/名称/数量/价格一起清除
        diyCustomSlots.forEach(c => {
          ensureCustomSlot(c.key);
          diyBuild[c.key].id = null;
          diyBuild[c.key].label = '';
          diyBuild[c.key].name = '';
          diyBuild[c.key].qty = 0;
          diyBuild[c.key].price = 0;
          diySearch[c.key] = '';
        });
        diySelectedIdx.value = null;
        diyEditing.value = false;
        saveDiyBuild();
        ElementPlus.ElMessage.success('已清除');
      }).catch(() => {});
    };

    /* ---------- 导出配置（弹窗二选一：Excel 配置单 / JPG 图片） ---------- */
    // 导出 Excel 的表头（与工作台表格表头保持一致；若后续调整表格列名，同步改这里即可全局生效）
    const DIY_EXPORT_HEADERS = ['硬件', '型号名称', '数量', '参考价格'];
    // 按工作台表格当前状态动态生成 Excel 配置单（以「配置单.xlsx」模板为标准）：
    //   第1行：大标题（diyTitle，合并整行）→ 第2行：表头 → 9固定+4自定义明细行 → 小计/杂项行 → 合计行
    //   小计行：杂项费用开关开启时有右侧金额格子（A:C合并），关闭时整行合并占满（无格子）
    const diyExportExcel = () => {
      diyExportVisible.value = false; // 从弹窗触发时同步关闭
      if(!window.XLSX) { ElementPlus.ElMessage.warning('缺少表格解析库，无法导出'); return; }
      const num = (v) => (v === '' || v === undefined || v === null || isNaN(Number(v))) ? 0 : Number(v);
      // 明细行（9固定行 + 4自定义行，行数与工作台表格始终一致，未填的留空；顺序跟随自定义格式）
      const body = [];
      diyDisplayRows.value.forEach(row => {
        const p = diyBuild[row.key];
        const label = row.kind === 'fixed'
          ? row.label
          : ((p && p.label && String(p.label).trim()) ? p.label : '');
        body.push([label, (p && p.name) ? p.name : '', (p && p.name) ? num(p.qty) : 0, (p && p.name) ? num(p.price) : 0]);
      });
      const aoa = [];
      aoa.push([String(diyTitle.value || '').trim() || '配机']);          // 第1行：大标题
      aoa.push(DIY_EXPORT_HEADERS.slice());                                // 第2行：表头
      body.forEach(r => aoa.push(r));                                      // 明细行
      const misc = diyMiscResult.value.misc;                               // 杂项总金额（与表格格子一致，含抹零）
      aoa.push(diyMiscEnabled.value                                        // 小计/杂项行
        ? [(diyBuild.__subtotalLabel || ''), '', '', misc]
        : [(diyBuild.__subtotalLabel || ''), '', '', '']);
      aoa.push([(diyBuild.__totalLabel || ''), '', '合计：' + diyMiscResult.value.total, '']); // 合计行
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      // 合并单元格：与模板一致（标题A:D、小计A:C+D或A:D占满、合计A:B + C:D）
      const subIdx = 2 + diySlots.length + diyCustomSlots.length; // 小计行（0基）
      ws['!merges'] = [
        { s:{r:0,c:0}, e:{r:0,c:3} },
        diyMiscEnabled.value
          ? { s:{r:subIdx,c:0}, e:{r:subIdx,c:2} }
          : { s:{r:subIdx,c:0}, e:{r:subIdx,c:3} },
        { s:{r:subIdx+1,c:0}, e:{r:subIdx+1,c:1} },
        { s:{r:subIdx+1,c:2}, e:{r:subIdx+1,c:3} }
      ];
      ws['!cols'] = [{wch:11},{wch:50},{wch:8},{wch:15}]; // 参照模板列宽
      ws['!rows'] = [{hpt:30},{hpt:22}];                  // 标题行加高
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '配机配置单');
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      XLSX.writeFile(wb, `配机配置单_${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.xlsx`);
    };

    /* ---------- 导出 JPG 图片（后台克隆当前 UI 状态→空白背景截图：去按钮/占位提示，四周300px留白，输出≥2K） ---------- */
    const diyExportVisible = ref(false);
    const onDiyExport = () => { diyExportVisible.value = true; };
    const diyExportJpg = () => {
      diyExportVisible.value = false;
      if(!window.html2canvas){ ElementPlus.ElMessage.warning('缺少截图组件，无法导出图片'); return; }
      const card = document.querySelector('.diy-workstation-card');
      if(!card){ ElementPlus.ElMessage.warning('未找到配机表格区域'); return; }
      const PAD = 80;                                         // 四周留白（设计px）
      const baseW = card.offsetWidth || (2 * PAD + 1280);
      const scale = Math.max(2, Math.ceil(2560 / baseW));     // 保证输出宽度 ≥ 2560px（2K）
      window.html2canvas(card, {
        scale,
        backgroundColor:'#ffffff',
        useCORS:true,
        onclone: (doc) => {
          const root = doc.querySelector('.diy-workstation-card');
          if(!root) return;
          // 卡片边框（与工具中一致的浅灰边框），阴影改为在输出层手动绘制（更重）
          root.style.border = '1px solid #e4e7ed';
          root.style.boxShadow = 'none';
          // 去掉工具栏的「导出配置 / 清除 / 设置」三个按钮
          root.querySelectorAll('.diy-export-btn, .diy-clear-btn, .diy-settings-btn').forEach(b => { b.style.display = 'none'; });
          // 输入框/文本域全部转成纯文本节点：预览渲染稳定（文字不会偏移），且无"选择......"占位提示
          root.querySelectorAll('input, textarea').forEach(inp => {
            const div = doc.createElement('div');
            div.textContent = inp.value || '';
            div.style.boxSizing = 'border-box';
            div.style.width = '100%';
            div.style.minHeight = '1em';
            div.style.overflow = 'hidden';
            const ts = doc.defaultView.getComputedStyle(inp);
            div.style.font = ts.font;
            div.style.color = ts.color;
            div.style.padding = ts.padding;
            div.style.lineHeight = '1';
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.justifyContent = ((inp.style.textAlign || ts.textAlign) === 'center') ? 'center' : 'flex-start';
            inp.parentNode.replaceChild(div, inp);
          });
          // 清除单元格选中/编辑高亮
          root.querySelectorAll('.diy-cell-selected, .diy-cell-editing').forEach(el => {
            el.classList.remove('diy-cell-selected', 'diy-cell-editing');
          });
        }
      }).then(canvas => {
        // 四周 300px 灰色留白 + 卡片右下加重阴影
        const m = PAD * scale;
        const sh = 12 * scale;   // 阴影偏移
        const ex = 10 * scale;   // 阴影额外扩展
        const cp = 8 * scale;    // 卡片圆角
        const out = document.createElement('canvas');
        out.width = canvas.width + m * 2 + ex;
        out.height = canvas.height + m * 2 + ex;
        const octx = out.getContext('2d');
        // 背景：工具页面同款灰
        octx.fillStyle = '#f5f7fa';
        octx.fillRect(0, 0, out.width, out.height);
        octx.save();
        const shadow = (ox, oy, a) => {
          octx.fillStyle = `rgba(40,50,70,${a})`;
          if(octx.roundRect){
            octx.beginPath();
            octx.roundRect(m + ox, m + oy, canvas.width, canvas.height, cp);
            octx.fill();
          }else{
            octx.fillRect(m + ox, m + oy, canvas.width, canvas.height);
          }
        };
        // 三层阴影由淡到实，整体向右下偏移，形成“重阴影”
        shadow(ex, sh, 0.10);
        shadow(ex * 0.6, sh * 0.6, 0.14);
        shadow(ex * 0.25, sh * 0.3, 0.20);
        octx.restore();
        // 卡片本体
        octx.drawImage(canvas, m, m);
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        const a = document.createElement('a');
        a.href = out.toDataURL('image/jpeg', 0.92);
        a.download = `配机配置单_${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.jpg`;
        a.click();
      }).catch(() => { ElementPlus.ElMessage.error('图片导出失败，请稍后重试'); });
    };

    /* ---------- 硬件兼容性校验 ---------- */
    // 校验结果状态：null=未校验，对象=校验结果（含 status / items）
    const compatResult = ref(null);

    // 根据 diyBuild 中保存的报价 id，反查对应基础库配件（含分类字段 / specs）
    const getDiyBasePart = (catKey) => {
      const b = diyBuild[catKey];
      if (!b || !b.id) return null;
      const quote = merchantQuotes.value.find(q => q.id === b.id);
      if (!quote || quote.baseId == null) return null;
      const list = diyPartSourceMap[catKey] ? diyPartSourceMap[catKey]() : [];
      return list.find(p => p.id === quote.baseId) || null;
    };

    // 检查基础库中是否存在指定 id 的型号（被删除则返回 false）
    const baseLibPartExists = (catKey, baseId) => {
      if (baseId == null) return false;
      const list = diyPartSourceMap[catKey] ? diyPartSourceMap[catKey]() : [];
      return !!list.find(p => p.id === baseId);
    };
    // 某行/报价的基础型号匹配是否已丢失（基础库型号被删除）
    const isQuoteBaseLost = (row) => !!(row && row.baseId != null && row.catKey && !baseLibPartExists(row.catKey, row.baseId));

    // 从 CPU 的 brand/series/gen 推导插槽
    const cpuSocketOf = (cpu) => {
      if (!cpu) return null;
      // Intel Ultra 系列：无 gen，固定 LGA1851
      if (cpu.brand === 'Intel' && /^Ultra/.test(cpu.series || '')) return 'LGA1851';
      const gen = String(cpu.gen || '');
      const m = gen.match(/(LGA\d+|AM\d+)/);
      return m ? m[1] : null;
    };

    // 从 CPU 推导支持的内存类型（DDR4 / DDR5 / 双支持）
    const cpuMemTypesOf = (cpu) => {
      if (!cpu) return [];
      if (cpu.brand === 'Intel' && /^Ultra/.test(cpu.series || '')) return ['DDR5'];
      const gen = String(cpu.gen || '');
      const types = [];
      if (/DDR4/.test(gen)) types.push('DDR4');
      if (/DDR5/.test(gen)) types.push('DDR5');
      return types;
    };

    // 主板实际支持的内存类型（结合 socket + memType 字段）
    const mbMemTypesOf = (mb) => {
      if (!mb) return [];
      const socket = mb.socket || '';
      // LGA1700 由 memType 字段决定；其余插槽固定
      if (socket === 'LGA1700') {
        return mb.memType ? [mb.memType] : [];
      }
      if (socket === 'LGA1200' || socket === 'AM4') return ['DDR4'];
      if (socket === 'LGA1851' || socket === 'AM5') return ['DDR5'];
      return [];
    };

    // 从尺寸字符串中提取第 idx 个数字（0=长, 1=宽, 2=高），单位 mm
    const parseDim = (sizeStr, idx) => {
      if (!sizeStr) return null;
      const nums = String(sizeStr).match(/\d+(?:\.\d+)?/g);
      if (!nums || nums.length <= idx) return null;
      return parseFloat(nums[idx]);
    };
    // 从 "165mm" / "165 mm" 这类字符串中提取数值
    const parseMm = (str) => {
      if (!str) return null;
      const m = String(str).match(/(\d+(?:\.\d+)?)/);
      return m ? parseFloat(m[1]) : null;
    };
    // 从水冷类型 "360水冷" 中提取冷排尺寸数值
    const parseRadSize = (waterType) => {
      if (!waterType) return null;
      const m = String(waterType).match(/(\d+)/);
      return m ? m[1] : null;
    };

    /* ---- 兼容性校验辅助：档级/版本/风扇位识别（纯型号规则，不改数据库）---- */

    // 芯片组档级：Intel H=入门、B=主流、Z=旗舰；AMD A=入门、B=主流、X=旗舰
    const chipsetTierOf = (mb) => {
      if (!mb || !mb.chipset) return null;
      const cs = String(mb.chipset).toUpperCase();
      if (/^H/.test(cs) || /^A/.test(cs)) return 'low';
      if (/^B/.test(cs)) return 'mid';
      if (/^Z/.test(cs) || /^X/.test(cs)) return 'high';
      return null;
    };
    // CPU 是否可超频：Intel 型号含 K（K/KF/KS）；AMD 型号含 X（X/X3D 解锁倍频/PBO）
    const cpuOcCapableOf = (cpu) => {
      if (!cpu) return false;
      const n = String(cpu.name || '').toUpperCase();
      return cpu.brand === 'Intel' ? n.includes('K') : n.includes('X');
    };
    // 识别 PCIe 版本：从 "PCIe 4.0 x16" / "PCI-E 5.0" / "PCI Express 3.0" 类文本提取，
    // 只认 3.0/4.0/5.0（限定 PCI 语境，避免把 HDMI/DP/USB 等其它数字误当 PCIe 版本）
    const pcieVerOf = (s) => {
      if (!s) return null;
      const m = String(s).match(/(?:PCI\s?E?|PCI\s?Express)\s*[^\d]{0,12}?([345])(?:\.0)?/i);
      return m ? parseFloat(m[1]) : null;
    };
    // 机箱预留风扇位总数：解析 specs 中 frontFan/rearFan/sideFan/backFan/bottomFan 的 "×N"
    const CASE_FAN_FIELDS = ['frontFan', 'rearFan', 'sideFan', 'backFan', 'bottomFan'];
    const caseFanTotalOf = (casePart) => {
      if (!casePart || !casePart.specs) return null;
      let total = 0, found = false;
      CASE_FAN_FIELDS.forEach(f => {
        const v = casePart.specs[f];
        if (v == null || v === '') return;
        found = true;
        const m = String(v).match(/\u00d7(\d+)/);
        total += m ? parseInt(m[1], 10) : 0;
      });
      return found ? total : null;
    };

    // 执行兼容性校验，返回 { status: 'pass'|'warn'|'fail', items: [...] }
    const runCompatCheck = () => {
      const items = [];
      // 标题含"数据不全"的缺失提示自动归为 miss（灰色）级别，与真实 warning 警告区分
      const add = (level, title, detail) => items.push({
        level: String(title).includes('数据不全') ? 'miss' : level,
        title, detail
      });

      const cpu  = getDiyBasePart('cpu');
      const mb   = getDiyBasePart('mb');
      const ram  = getDiyBasePart('ram');
      const gpu  = getDiyBasePart('gpu');
      const cooler = getDiyBasePart('cooler');
      const casePart = getDiyBasePart('case');
      const psu  = getDiyBasePart('psu');
      const fan  = getDiyBasePart('fan');

      // 0. 裸标型号检测：选中的硬件为裸标（关键分类字段全空）时，提示该硬件型号需补全信息
      [['cpu', cpu, 'CPU'], ['mb', mb, '主板'], ['ram', ram, '内存'], ['gpu', gpu, '显卡'],
        ['cooler', cooler, '散热器'], ['case', casePart, '机箱'], ['psu', psu, '电源'], ['fan', fan, '风扇']
      ].forEach(([ck, part, label]) => {
        if (part && isBarePart(part, ck)) {
          add('warning', label + '型号信息待补全',
            '当前为裸标型号（关键分类字段未填写），请先补全信息，再进行兼容性校验');
        }
      });

      // 1. CPU 插槽 vs 主板插槽
      if (cpu && mb) {
        const cpuSocket = cpuSocketOf(cpu);
        const mbSocket = mb.socket || null;
        if (!cpuSocket && !mbSocket) {
          add('warning', 'CPU/主板数据不全', '缺少：插槽信息（CPU 与主板插槽均无法识别）');
        } else if (!cpuSocket) {
          add('warning', 'CPU 数据不全', '缺少：插槽信息（无法与主板插槽比对）');
        } else if (!mbSocket) {
          add('warning', '主板数据不全', '缺少：插槽信息（无法与 CPU 插槽比对）');
        } else {
          if (cpuSocket !== mbSocket) {
            add('error', 'CPU 与主板插槽不兼容',
              `CPU 插槽：${cpuSocket}，主板插槽：${mbSocket}`);
          } else {
            add('ok', 'CPU 与主板插槽匹配', `${cpuSocket}`);
          }
        }
      }

      // 1a2. 芯片组功能分级（2.1.2 报告）：入门芯片组不支持可超频 CPU 超频 → 软性功能受限
      if (cpu && mb) {
        const tier = chipsetTierOf(mb);
        if (!tier) {
          add('warning', '主板数据不全', '缺少：芯片组信息（无法判断超频支持）');
        } else {
          const oc = cpuOcCapableOf(cpu);
          if (tier === 'low' && oc) {
            add('warning', '入门芯片组：CPU 超频功能受限',
              `${cpu.name}（可超频）搭配 ${mb.chipset} 无法/受限超频，如需超频请换 B/Z（Intel）或 B/X（AMD）芯片组`);
          } else {
            add('ok', '芯片组功能匹配', `${mb.chipset} ${tier === 'low' ? '满足 ' + cpu.name + ' 基础使用需求' : (tier === 'high' ? '支持超频与满血扩展' : '支持超频与常用扩展')}`);
          }
        }
      }

      // 1b. 散热器扣具 vs CPU 插槽（散热器标注支持的插槽列表，不含 CPU 插槽即无法安装）
      if (cooler && cpu) {
        const hasSockets = !!cooler.sockets && cooler.sockets.length > 0;
        if (!hasSockets) {
          add('warning', '散热器数据不全', '缺少：扣具支持信息（无法校验散热器扣具与 CPU 插槽）');
        } else {
          const cpuSocket = cpuSocketOf(cpu);
          if (cpuSocket) {
            const sockets = cooler.sockets.map(s => String(s).toUpperCase());
            // 兼容别名：AM5 扣具一般可兼容 AM4 之类的写法在这里按字面比较
            if (sockets.includes(cpuSocket.toUpperCase())) {
              add('ok', '散热器扣具支持 CPU 插槽', `${cpuSocket}`);
            } else {
              add('error', '散热器扣具不支持该 CPU 插槽',
                `CPU 插槽：${cpuSocket}，散热器扣具：${cooler.sockets.join('/')}`);
            }
          } else {
            add('warning', 'CPU 数据不全', '缺少：插槽信息（无法校验散热器扣具）');
          }
        }
      }

      // 1c. 主板版型 vs 机箱支持版型（ITX < M-ATX < ATX < E-ATX）
      if (mb && casePart) {
        const FORM_LEVEL = { 'ITX':1, 'M-ATX':2, 'ATX':3, 'E-ATX':4 };
        const mbForm  = FORM_LEVEL[String(mb.size || '').toUpperCase()];
        const caseForm = FORM_LEVEL[String(casePart.board || '').toUpperCase()];
        if (!mbForm && !caseForm) {
          add('warning', '主板/机箱数据不全', '缺少：版型信息（主板与机箱版型均无法识别）');
        } else if (!mbForm) {
          add('warning', '主板数据不全', `缺少：版型信息（当前：${mb.size || '未填'}）`);
        } else if (!caseForm) {
          add('warning', '机箱数据不全', `缺少：支持版型信息（当前：${casePart.board || '未填'}）`);
        } else {
          if (mbForm > caseForm) {
            add('error', '主板版型超出机箱支持',
              `主板：${mb.size}，机箱支持：${casePart.board}`);
          } else if (caseForm > mbForm) {
            add('ok', '主板版型可装入机箱', `${mb.size} ≤ ${casePart.board}`);
          } else {
            add('ok', '主板版型与机箱匹配', `${mb.size}`);
          }
        }
      }

      // 2. 内存类型 vs 主板内存支持
      if (ram && mb) {
        const ramDdr = ram.ddr || null;
        const mbTypes = mbMemTypesOf(mb);
        if (!ramDdr || !mbTypes.length) {
          if (!ramDdr && !mbTypes.length) {
            add('warning', '内存/主板数据不全', '缺少：内存代数（DDR）与主板内存类型支持');
          } else if (!ramDdr) {
            add('warning', '内存数据不全', '缺少：内存代数（DDR）信息');
          } else {
            add('warning', '主板数据不全', `缺少：内存类型支持信息（当前：${mb.memType || '未填'}）`);
          }
        } else {
          if (!mbTypes.includes(ramDdr)) {
            add('error', '内存类型与主板不兼容',
              `内存：${ramDdr}，主板支持：${mbTypes.join('/')}`);
          } else {
            add('ok', '内存类型与主板匹配', ramDdr);
          }
        }
        // 同时校验 CPU 是否支持该内存（CPU 与主板双约束；DDR 代数由 CPU 内存控制器锁死 → 必须调整）
        if (cpu && ramDdr) {
          const cpuTypes = cpuMemTypesOf(cpu);
          if (!cpuTypes.length) {
            add('warning', 'CPU 数据不全', '缺少：内存类型支持信息（无法校验与内存代数）');
          } else if (!cpuTypes.includes(ramDdr)) {
            add('error', 'CPU 不支持该内存类型',
              `内存：${ramDdr}，CPU 支持：${cpuTypes.join('/')}`);
          }
        }
        // 内存频率 vs 主板最大支持频率
        const ramFreq = ram.speed ? parseMm(String(ram.speed)) : null;
        const mbMaxFreq = mb.specs && mb.specs.maxMemFreq ? parseMm(String(mb.specs.maxMemFreq)) : null;
        if (!ramFreq && !mbMaxFreq) {
          add('warning', '内存/主板数据不全', '缺少：内存频率与主板最大支持频率');
        } else if (!ramFreq) {
          add('warning', '内存数据不全', '缺少：频率信息');
        } else if (!mbMaxFreq) {
          add('warning', '主板数据不全', '缺少：内存最大支持频率');
        } else if (ramFreq > mbMaxFreq) {
          add('warning', '内存频率超出主板支持上限',
            `内存：${ram.speed}，主板最高：${mb.specs.maxMemFreq}`);
        }

        // 2d. 内存条数 vs 主板内存槽数（分类区：ramCount 只有 2 / 4）
        //     配单表里内存行的"数量"按条数算；超过槽位数就插不下
        const ramSlots = Number(mb.ramCount) || 0;
        const ramQty = Number((diyBuild['ram'] && diyBuild['ram'].qty) || 0);
        if (!ramSlots) {
          if (ramQty) add('warning', '主板数据不全', '缺少：内存槽数（无法校验内存条数）');
        } else if (ramQty > ramSlots) {
          add('error', '内存条数超出主板内存槽数',
            `配了 ${ramQty} 条内存，主板只有 ${ramSlots} 个内存槽`);
        } else if (ramQty) {
          add('ok', '内存条数符合主板槽位', `${ramQty} 条 ≤ ${ramSlots} 槽`);
        }
      }

      // 3. 风冷高度 vs 机箱风冷限高
      if (cooler && casePart && cooler.type === '风冷') {
        // 尺寸识别：1段数字=高度；3段（长×宽×高）取最后一段为高度；
        // 2段/4段及以上、或完全没填 → 数据不全，卡片内提醒（缺尺寸）
        const airRaw = (cooler.specs && cooler.specs.airSize) || '';
        const airTrim = String(airRaw).trim();
        const airNums = airTrim ? String(airTrim).match(/\d+(?:\.\d+)?/g) : null;
        const airCount = airNums ? airNums.length : 0;
        const caseH = parseMm(casePart.coolerHeight);
        if (!airTrim || airCount === 0) {
          add('warning', '散热器数据不全', '缺少：尺寸（散热器高度无法校验）');
          if (caseH == null) add('warning', '机箱数据不全', '缺少：风冷限高信息');
        } else if (airCount === 2 || airCount >= 4) {
          add('warning', '散热器数据不全',
            `尺寸格式异常：${airTrim}（应为长×宽×高，如 132×126×165mm，高度无法可靠识别）`);
          if (caseH == null) add('warning', '机箱数据不全', '缺少：风冷限高信息');
        } else {
          // 1段或3段：取最后一个数字为高度
          const coolerH = parseFloat(airNums[airNums.length - 1]);
          if (caseH == null) {
            add('warning', '机箱数据不全', '缺少：风冷限高信息（散热器高度 ' + coolerH + 'mm 无法比对）');
          } else if (coolerH > caseH) {
            add('error', '风冷散热器超高',
              `散热器高度：${coolerH}mm，机箱限高：${caseH}mm`);
          } else {
            add('ok', '风冷高度符合机箱限高', `${coolerH}mm ≤ ${caseH}mm`);
          }
        }
      }

      // 3b. 水冷冷排尺寸 vs 机箱冷排支持
      if (cooler && casePart && cooler.type === '水冷') {
        const rad = parseRadSize(cooler.waterType);
        const supported = casePart.radSize || [];
        if (!rad && !supported.length) {
          add('warning', '散热器/机箱数据不全', '缺少：冷排尺寸与机箱冷排支持信息');
        } else if (!rad) {
          add('warning', '散热器数据不全', '缺少：冷排尺寸（当前：' + (cooler.waterType || '未填') + '）');
        } else if (!supported.length) {
          add('warning', '机箱数据不全', '缺少：冷排支持尺寸（无法校验 ' + rad + 'mm 冷排）');
        } else if (!supported.includes(rad)) {
          add('error', '水冷冷排尺寸机箱不支持',
            `冷排尺寸：${rad}mm，机箱支持：${supported.length ? supported.join('、') : '无'}`);
        } else {
          add('ok', '水冷冷排尺寸机箱支持', `${rad}mm`);
        }
      }

      /* 3d. 电源规格 vs 机箱支持电源规格（都来自分类区的选项）
         注意：两边的值不是同一套——机箱老数据里有 ATX（220mm/225mm/240mm），
         所以不能直接比字符串，要取括号里的毫米数比大小；SFX/TFX 单独判。 */
      if (psu && casePart) {
        const psuSize = String(psu.size || '').trim();
        const caseSize = String(casePart.psuSize || '').trim();
        const psuLen = parseMm(psuSize);          // ATX（160mm）→ 160；SFX → null
        const caseLen = parseMm(caseSize);
        const kindOf = (s) => /SFX/i.test(s) ? 'sfx' : (/TFX/i.test(s) ? 'tfx' : (/ATX/i.test(s) ? 'atx' : ''));
        const pk = kindOf(psuSize), ck = kindOf(caseSize);
        if (!psuSize || !caseSize) {
          add('warning', '电源/机箱数据不全', '缺少：电源规格或机箱支持的电源规格');
        } else if (pk === 'atx' && ck === 'atx') {
          if (psuLen && caseLen && psuLen > caseLen) {
            add('error', '电源长度超出机箱电源仓',
              `电源：${psuSize}，机箱支持到：${caseSize}`);
          } else if (psuLen && caseLen) {
            add('ok', '电源长度符合机箱', `${psuSize} ≤ ${caseSize}`);
          }
        } else if (pk === ck) {
          add('ok', '电源规格符合机箱', psuSize);
        } else if (pk === 'sfx' && ck === 'atx') {
          add('warning', 'SFX 小电源装 ATX 机箱需转接架',
            `电源：${psuSize}，机箱：${caseSize}（要用 SFX 转 ATX 支架，走线会更紧）`);
        } else {
          add('error', '电源规格与机箱不匹配',
            `电源：${psuSize}，机箱支持：${caseSize}`);
        }
      }

      // 4. 显卡长度 vs 机箱显卡限长
      if (gpu && casePart) {
        const gpuLen = parseDim(gpu.specs && gpu.specs.size, 0);
        const caseLen = parseMm(casePart.gpuLen);
        if (gpuLen == null && caseLen == null) {
          add('warning', '显卡/机箱数据不全', '缺少：显卡尺寸与机箱显卡限长');
        } else if (gpuLen == null) {
          add('warning', '显卡数据不全', '缺少：尺寸信息（无法与机箱限长比对）');
        } else if (caseLen == null) {
          add('warning', '机箱数据不全', '缺少：显卡限长信息（显卡长 ' + gpuLen + 'mm 无法比对）');
        } else if (gpuLen > caseLen) {
          add('error', '显卡长度超出机箱限制',
            `显卡长度：${gpuLen}mm，机箱限长：${caseLen}mm`);
        } else {
          add('ok', '显卡长度符合机箱限制', `${gpuLen}mm ≤ ${caseLen}mm`);
        }
      }

      // 4a2. PCIe 版本降级损耗（报告 2.4.2 可调整）：显卡 PCIe 版本高于主板插槽版本 → 带宽降级
      if (gpu && mb) {
        const gVer = pcieVerOf(gpu.specs && gpu.specs.busInterface);
        const mVer = pcieVerOf(mb.specs && mb.specs.pcieMax);
        if (gVer == null && mVer == null) {
          add('warning', '显卡/主板数据不全', '缺少：PCIe 版本信息');
        } else if (gVer == null) {
          add('warning', '显卡数据不全', '缺少：PCIe 版本信息（无法与主板比对）');
        } else if (mVer == null) {
          add('warning', '主板数据不全', '缺少：PCIe 版本信息（显卡 PCIe ' + gVer.toFixed(1) + ' 无法比对）');
        } else if (gVer > mVer) {
          add('warning', 'PCIe 版本降级：显卡带宽受限',
            `显卡：PCIe ${gVer.toFixed(1)}，主板插槽：PCIe ${mVer.toFixed(1)}（按低版本运行，高端显卡损耗明显）`);
        } else {
          add('ok', 'PCIe 版本满足显卡', `主板 PCIe ${mVer.toFixed(1)} ≥ 显卡 PCIe ${gVer.toFixed(1)}`);
        }
      }

      // 4b. 显卡供电接口 vs 电源 PCIe 供电接口
      if (gpu && psu) {
        const gpuPin = String(gpu.power || '').toLowerCase();         // 如 8Pin / 16Pin
        const psuPins = (psu.vgaPower || []).map(x => String(x).toLowerCase());
        if (!gpuPin || !psuPins.length) {
          if (!gpuPin && !psuPins.length) {
            add('warning', '显卡/电源数据不全', '缺少：显卡供电接口与电源 PCIe 供电接口');
          } else if (!gpuPin) {
            add('warning', '显卡数据不全', '缺少：供电接口信息（无法与电源比对）');
          } else {
            add('warning', '电源数据不全', '缺少：显卡供电接口信息');
          }
        } else {
          const need16 = gpuPin.includes('16');
          const need8  = gpuPin.includes('8');
          const has16 = psuPins.some(x => x.includes('16'));
          const has8  = psuPins.some(x => x.includes('8'));
          if (need16 && !has16) {
            // 报告 2.7.1：新显卡 12VHPWR 必须电源原生适配，8Pin 转接存在安全隐患 → 必须调整
            add('error', '电源无原生 16Pin 显卡接口（必须更换）',
              `显卡：${gpu.power}，电源提供：${psu.vgaPower.join('/')}；12VHPWR 需原生适配，8Pin 转接存在安全隐患`);
          } else if (need8 && !has8) {
            add('error', '电源缺少 8Pin 显卡供电',
              `显卡：${gpu.power}，电源提供：${psu.vgaPower.join('/')}`);
          } else if (gpuPin && (has8 || has16)) {
            add('ok', '电源可满足显卡供电', `显卡：${gpu.power}，电源：${psu.vgaPower.join('/')}`);
          }
        }
      }

      // 4c. 电源额定功率 vs 整机估算功耗（CPU + 显卡 + 100W 外设余量）
      //     报告 2.7.2：整机满载功耗需低于电源额定的 80%，即额定 ≥ 功耗×1.25 达标
      if (psu) {
        const psuWatt = parseMm(String(psu.watt));
        let total = 100;  // 主板/内存/硬盘/风扇等基础功耗
        let cpuTdp = null, gpuPower = null;
        if (cpu && cpu.specs) cpuTdp = parseMm(String(cpu.specs.tdp || ''));
        if (gpu && gpu.specs) gpuPower = parseMm(String(gpu.specs.power || ''));
        if (cpu && cpuTdp == null) add('warning', 'CPU 数据不全', '缺少：功耗（TDP）信息（整机功耗估算偏低）');
        if (gpu && gpuPower == null) add('warning', '显卡数据不全', '缺少：功耗信息（整机功耗估算偏低）');
        if (cpuTdp != null) total += cpuTdp;
        if (gpuPower != null) total += gpuPower;
        if (psuWatt == null) {
          add('warning', '电源数据不全', '缺少：额定功率信息（无法校验整机功耗）');
        } else if (psuWatt < total) {
          add('error', '电源功率不足以带动整机',
            `估算功耗：约 ${total}W，电源额定：${psu.watt}W`);
        } else if (psuWatt < total * 1.25) {
          add('warning', '电源功率余量偏小',
            `估算功耗：约 ${total}W，电源额定：${psu.watt}W（建议 ≥${Math.ceil(total*1.25)}W，预留 20%+ 冗余）`);
        } else {
          add('ok', '电源功率余量充足',
            `估算功耗：约 ${total}W，电源额定：${psu.watt}W`);
        }
      }

      // 4d. 机箱风扇位 vs 选配风扇数量（报告 2.8.1f 必须调整：超出安装位无法装配）
      //     仅超限（error）或散热不足（warning）时显示，正常不出条目（不占空间）
      if (casePart) {
        const caseFanTotal = caseFanTotalOf(casePart);
        const diyFanCount = Number((diyBuild['fan'] && diyBuild['fan'].qty) || 0);
        if (caseFanTotal == null) {
          add('warning', '机箱数据不全', '缺少：风扇位信息（无法校验风扇数量）');
        } else {
          if (diyFanCount > caseFanTotal) {
            add('error', '选配风扇超出机箱风扇安装位',
              `选配风扇：${diyFanCount} 个，机箱风扇位：${caseFanTotal} 个（多余风扇无安装位置）`);
          }
          // 4e. 散热风扇总数 ≤3 → 散热隐患（报告 2.8.2 可调整）
          const totalFans = caseFanTotal + diyFanCount;
          if (totalFans <= 3) {
            add('warning', '机箱散热风扇总数偏少',
              `装机风扇约 ${totalFans} 个（机箱 ${caseFanTotal} + 选配 ${diyFanCount}），高负载易积热，建议增补风扇`);
          }
        }
      }

      // 统计整体状态
      let status = 'pass';
      if (items.some(i => i.level === 'error')) status = 'fail';
      else if (items.some(i => i.level === 'warning')) status = 'warn';

      // 若没有可校验的项（关键配件都没选），给出提示
      const hasAny = !!(cpu || mb || ram || gpu || cooler || casePart || psu);
      if (!hasAny) {
        add('info', '暂无配件可校验', '请先选择 CPU / 主板 / 内存 / 显卡 / 散热 / 机箱 等配件');
      }

      // 5. 合并"数据不全"(miss)：同一硬件（型号）缺多项时只保留一条提醒，
      //    标题统一换成当前所选该硬件在基础数据库中的型号名称，缺失项串联合并
      const MISS_GROUP = [
        { keys:['CPU'],    label:'CPU',    name:cpu && cpu.name },
        { keys:['主板'],   label:'主板',   name:mb && mb.name },
        { keys:['内存'],   label:'内存',   name:ram && ram.name },
        { keys:['显卡'],   label:'显卡',   name:gpu && gpu.name },
        { keys:['散热器'], label:'散热器', name:cooler && cooler.name },
        { keys:['机箱'],   label:'机箱',   name:casePart && casePart.name },
        { keys:['电源'],   label:'电源',   name:psu && psu.name },
        { keys:['风扇'],   label:'风扇',   name:fan && fan.name }
      ];
      const missGroups = [];
      items.forEach(it => {
        if (it.level !== 'miss') return;
        MISS_GROUP.forEach(g => {
          if (g.keys.some(k => it.title.includes(k))) {
            const brief = String(it.detail || '').replace(/^缺少：/,'').split('（')[0].trim();
            if (brief) {
              const grp = missGroups.find(x => x.g === g);
              if (grp) grp.details.push(brief);
              else missGroups.push({ g, details: [brief] });
            }
          }
        });
      });
      if (missGroups.length) {
        let mi = items.length;
        while (mi--) { if (items[mi].level === 'miss') items.splice(mi, 1); }
        missGroups.forEach(grp => {
          items.push({
            level: 'miss',
            title: grp.g.name || grp.g.label,
            detail: '需要补全信息（缺少：' + grp.details.join('、') + '）'
          });
        });
      }

      // 排序：不通过(error) → 警告(warning) → 数据不全(miss) → 提示(info) 依次排列
      items.sort((a, b) => {
        const rank = { error: 0, warning: 1, miss: 2, info: 3, ok: 3 };
        return (rank[a.level] ?? 3) - (rank[b.level] ?? 3);
      });
      // 过滤：ok（通过）项不展示，避免占用卡片空间；仅保留 error/warning/info
      const visibleItems = items.filter(i => i.level !== 'ok');

      compatResult.value = { status, items: visibleItems, checkedAt: Date.now() };
      return compatResult.value;
    };

    // 实时校验开关：开启后监听配机组合变化并自动重新校验
    const compatEnabled = ref(false);

    // 开关切换：开启立即校验一次；关闭则清空结果（卡片常驻显示空态）
    const onCompatToggle = (val) => {
      if (val) runCompatCheck();
      else compatResult.value = null;
    };

    // 关注影响兼容性的槽位选中 id：8 个固定槽（含风扇，风扇数量校验依赖其选中型号）
    const compatWatchKey = computed(() =>
      ['cpu','mb','ram','gpu','cooler','case','psu','fan']
        .map(k => (diyBuild[k] && diyBuild[k].id) || '')
        .join('|')
    );
    watch(compatWatchKey, () => {
      if (compatEnabled.value) runCompatCheck();
    });
    // 风扇数量（qty）变化也触发实时校验（风扇数量校验依赖数量值）
    watch(() => Number((diyBuild['fan'] && diyBuild['fan'].qty) || 0), () => {
      if (compatEnabled.value) runCompatCheck();
    });

    // —— 型号详情卡片（悬浮在表格右侧，开关控制，显示当前选中槽位的型号详情）——
    const diyDetailEnabled = ref(false);
    const diyDetailRow = computed(() => {
      if(!diyDetailEnabled.value) return null;
      const idx = diySelectedIdx.value;
      if(idx === null) return null;
      const cell = DIY_CELLS[idx];
      if(!cell || (cell.rowKind !== 'fixed' && cell.rowKind !== 'custom')) return null;
      const slot = diyBuild[cell.key];
      if(!slot || !slot.name) return null;
      // 匹配逻辑：槽位选中项来自商家报价库（id=报价记录id）→ 先找报价 → 通过报价的 baseId 调出它所匹配的基础型号
      let catKey = null, row = null;
      if(slot.id != null){
        const quote = merchantQuotes.value.find(q => q.id === slot.id);
        if(quote && quote.baseId != null){
          const list = diyPartSourceMap[quote.catKey] ? diyPartSourceMap[quote.catKey]() : [];
          row = list.find(p => p.id === quote.baseId) || null;
          if(row) catKey = quote.catKey;
        }
      }
      // 兜底：id 直接指向基础型号（历史/手工数据），或按名称匹配基础库（手动输入的临时型号）
      if(!row){
        if(cell.rowKind === 'fixed'){
          const list = PARTS_REF[cell.key];
          if(list){
            row = list.value.find(p => p.id === slot.id) || list.value.find(p => p.name === slot.name);
            catKey = cell.key;
          }
        } else {
          for(const ck in PARTS_REF){
            row = PARTS_REF[ck].value.find(p => p.id === slot.id) || PARTS_REF[ck].value.find(p => p.name === slot.name);
            if(row){ catKey = ck; break; }
          }
        }
      }
      if(!row) return null;
      return {
        name: row.name, detail: row.detail,
        catKey, owner: row,
        imgIds: Array.isArray(row.imgIds) ? row.imgIds : [],
        tags: buildDetailTags(catKey, row),
        freeRows: buildFreeRows(catKey, row),
        specs: buildSpecList(row.specs, catKey)
      };
    });

    // 自定义行：配件分类名失焦保存
    const onDiyCustomLabelInput = (key) => {
      ensureCustomSlot(key);
      saveDiyBuild();
    };
    // 自定义行：选中建议项（从配件库）
    const onDiyCustomSelect = (key, item) => {
      ensureCustomSlot(key);
      diyBuild[key].id = item.id;
      diyBuild[key].name = item.name;
      diyBuild[key].price = item.price;
      if(!diyBuild[key].qty || Number(diyBuild[key].qty) <= 0) diyBuild[key].qty = 1;
      saveDiyBuild();
    };
    // 自定义行：输入变化（非空即临时型号，空则清空名称但保留label）
    const onDiyCustomInput = (key) => {
      ensureCustomSlot(key);
      const val = (diySearch[key] || '').trim();
      if(val){
        // 名称与库选型号不一致时，解除关联并清空价格
        if(diyBuild[key].id && val !== diyBuild[key].name){
          diyBuild[key].id = null;
          diyBuild[key].price = 0;
        }
        diyBuild[key].name = val;
        if(!diyBuild[key].qty || Number(diyBuild[key].qty) <= 0) diyBuild[key].qty = 1;
      }else{
        diyBuild[key].name = '';
        diyBuild[key].qty = 0;
        diyBuild[key].price = 0;
        diyBuild[key].id = null;
      }
      saveDiyBuild();
    };
    // 自定义行：清除按钮
    const onDiyCustomClear = (key) => {
      ensureCustomSlot(key);
      diyBuild[key].name = '';
      diyBuild[key].qty = 0;
      diyBuild[key].price = 0;
      diyBuild[key].id = null;
      diySearch[key] = '';
      saveDiyBuild();
    };
    // 自定义行：失焦确认（trim + 默认值）
    const onDiyCustomNameBlur = (key) => {
      ensureCustomSlot(key);
      const val = (diySearch[key] || '').trim();
      diySearch[key] = val;
      if(val){
        // 名称与库选型号不一致时，解除关联并清空价格
        if(diyBuild[key].id && val !== diyBuild[key].name){
          diyBuild[key].id = null;
          diyBuild[key].price = 0;
        }
        diyBuild[key].name = val;
        if(!diyBuild[key].qty || Number(diyBuild[key].qty) <= 0) diyBuild[key].qty = 1;
      }else{
        diyBuild[key].name = '';
        diyBuild[key].qty = 0;
        diyBuild[key].price = 0;
        diyBuild[key].id = null;
      }
      saveDiyBuild();
    };

    const diyStats = computed(() => {
      let total = 0, count = 0;
      // 已选数仅统计9大硬件种类（型号非空才算已选）
      diySlots.forEach(s => {
        const p = diyBuild[s.key];
        if(!p) return;
        if(p.name) count++;
        // 未选型号但填过数量/价格的行也计入总价（“显示0”可直接编辑）
        total += (Number(p.qty) || 0) * (Number(p.price) || 0);
      });
      // 自定义配件行只计入总价，不计入已选数
      diyCustomSlots.forEach(c => {
        const p = diyBuild[c.key];
        if(p && p.name){
          total += (Number(p.qty) || 0) * (Number(p.price) || 0);
        }
      });
      return { selectedCount: count, totalPrice: total };
    });

    /* ---------- DIY 小计杂项设置（人工费/运费/调试费等，按列表顺序逐项累加进总价） ---------- */
    const DIY_MISC_KEY = 'diy_workstation_misc';
    const MISC_DEFAULTS = [
      { enabled:true,  name:'运费',   mode:'wholeFixed',   value:0 },
      { enabled:true,  name:'人工费', mode:'wholePercent', value:1 },
      { enabled:false, name:'调试费', mode:'wholeFixed',   value:0 }
    ];
    const loadDiyMisc = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(DIY_MISC_KEY));
        if(Array.isArray(raw) && raw.length){
          // 按默认顺序重排小分类（如运费排第一），已删项不恢复、自定义新项保留
          const byName = {};
          raw.forEach(m => { if(m && typeof m === 'object' && m.name) byName[m.name] = m; });
          const merged = [];
          MISC_DEFAULTS.forEach(d => {
            if(byName[d.name]){ merged.push(Object.assign({}, d, byName[d.name])); delete byName[d.name]; }
          });
          Object.keys(byName).forEach(k => merged.push(byName[k]));
          // 旧版本 mode 命名迁移：fixed→整机固定、percent→整机百分比、perUnit→各硬件固定
          const NORMALIZE_MODE = { fixed:'wholeFixed', percent:'wholePercent', perUnit:'partFixed' };
          merged.forEach(m => { if(NORMALIZE_MODE[m.mode]) m.mode = NORMALIZE_MODE[m.mode]; });
          return merged;
        }
      }catch(_){}
      return JSON.parse(JSON.stringify(MISC_DEFAULTS));
    };
    const diyMisc = ref(loadDiyMisc());
    const DIY_MISC_ENABLED_KEY = 'diy_workstation_misc_enabled';
    const DIY_AUX_EXTERNAL_KEY = 'diy_aux_external';
    const DIY_TIME_KEY = 'diy_time_enabled';
    const DIY_TIME_MODE_KEY = 'diy_time_mode';
    const diyMiscEnabled = ref(localStorage.getItem(DIY_MISC_ENABLED_KEY) !== '0'); // 杂项费用总开关，默认开
    const diyAuxExternal = ref(localStorage.getItem(DIY_AUX_EXTERNAL_KEY) === '1'); // 辅助项外置：按钮/已选提示搬到表格上方，默认关
    const diyTimeEnabled = ref(localStorage.getItem(DIY_TIME_KEY) === '1'); // 时间表总开关，默认关
    const diyTimeMode = ref(localStorage.getItem(DIY_TIME_MODE_KEY) || 'inner'); // 'inner'=内置卡片内 / 'outer'=外置到卡片上方
    const diyMiscVisible = ref(false);
    // 关闭设置面板时自动退出染色模式（清除画笔，恢复鼠标光标，避免残留十字准星）
    watch(diyMiscVisible, (v) => { if (!v && diyBrushColor.value) { diyBrushColor.value = ''; } });
    // 时间表：实时当前日期时间（每周六? 每秒刷新），格式如 2026年9月24日 星期四 14:30:05
    const pad2 = (n) => String(n).padStart(2, '0');
    const WEEK_CN = ['日','一','二','三','四','五','六'];
    const nowText = ref('');
    const refreshNowText = () => {
      const d = new Date();
      nowText.value = `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    };
    refreshNowText();
    const nowTimer = setInterval(refreshNowText, 1000);
    const DIY_FLOOR_ZERO_KEY = 'diy_workstation_floor_zero';
    // 抹零：总价小数位直接抹掉（向下取整）
    const diyFloorZero = ref(localStorage.getItem(DIY_FLOOR_ZERO_KEY) === '1');
    const toggleDiyFloorZero = () => { diyFloorZero.value = !diyFloorZero.value; };
    // 右侧悬浮卡片显示开关（默认开，可在「DIY设置」中关闭）
    const DIY_COMPAT_VISIBLE_KEY = 'diy_workstation_compat_visible';
    const DIY_DETAIL_VISIBLE_KEY = 'diy_workstation_detail_visible';
    const diyCompatVisible = ref(localStorage.getItem(DIY_COMPAT_VISIBLE_KEY) !== '0');
    const diyDetailVisible = ref(localStorage.getItem(DIY_DETAIL_VISIBLE_KEY) !== '0');

    /* ---------- 区域剥离（直播用）：仅保留 DIY 配单表弹出为独立窗口 ---------- */
    const detachItems = [
      { key: 'diy', label: 'DIY 配单表' }
    ];
    const detachState = reactive({ diy: false, compat: false, detail: false });
    const toggleDetach = (key) => {
      if (!window.__area) return;
      if (detachState[key]) window.__area.open(key);
      else window.__area.close(key);
    };
    // 主窗口监听：剥离窗口被意外关闭时把开关归位
    if (!isDetachWindow && window.__area) {
      window.__area.onLost((key) => { if (detachState[key]) detachState[key] = false; });
    }

    /* 主窗口 → 剥离窗口：实时同步 DIY 工作台状态（配单/顺序/颜色/选中/标题） */
    const collectDiySync = () => {
      const build = {};
      diySlots.concat(diyCustomSlots).forEach((k) => { if (diyBuild[k]) build[k] = { ...diyBuild[k] }; });
      build.__subtotalLabel = diyBuild.__subtotalLabel != null ? diyBuild.__subtotalLabel : '';
      build.__totalLabel = diyBuild.__totalLabel != null ? diyBuild.__totalLabel : '';
      return {
        build,
        search: { ...diySearch },
        order: (diyRowOrder.value || []).slice(),
        colors: { ...diyColorMap },
        bgColors: { ...diyBgColorMap },
        fonts: { ...diyFontMap },
        selectedIdx: diySelectedIdx.value,
        title: diyTitle.value != null ? diyTitle.value : '',
        auxExternal: diyAuxExternal != null ? !!diyAuxExternal.value : false,   // 辅助项外置状态联动
        timeEnabled: diyTimeEnabled != null ? !!diyTimeEnabled.value : false,   // 时间表开关联动
        timeMode: diyTimeMode != null ? (diyTimeMode.value || 'inner') : 'inner',
        miscEnabled: diyMiscEnabled != null ? !!diyMiscEnabled.value : false,   // 杂项费用总开关联动
        floorZero: diyFloorZero != null ? !!diyFloorZero.value : false,
        miscItems: diyMisc ? JSON.parse(JSON.stringify(diyMisc.value || [])) : []
      };
    };
    const applyDiySync = (s) => {
      if (!s || !s.build) return;
      diySlots.concat(diyCustomSlots).forEach((k) => {
        ensureDiyEntry(k);
        const v = s.build[k];
        if (v) {
          Object.assign(diyBuild[k], {
            id: v.id != null ? v.id : null,
            label: v.label != null ? v.label : '',
            name: v.name != null ? v.name : '',
            qty: Number(v.qty) || 0,
            price: Number(v.price) || 0
          });
        }
      });
      diyBuild.__subtotalLabel = s.build.__subtotalLabel != null ? s.build.__subtotalLabel : (diyBuild.__subtotalLabel || '');
      diyBuild.__totalLabel = s.build.__totalLabel != null ? s.build.__totalLabel : (diyBuild.__totalLabel || '');
      Object.keys(diySearch).forEach((k) => { delete diySearch[k]; });
      Object.keys(s.search || {}).forEach((k) => { diySearch[k] = s.search[k]; });
      if (Array.isArray(s.order)) diyRowOrder.value = s.order;
      Object.keys(diyColorMap).forEach((k) => { delete diyColorMap[k]; });
      Object.keys(s.colors || {}).forEach((k) => { diyColorMap[k] = s.colors[k]; });
      Object.keys(diyBgColorMap).forEach((k) => { delete diyBgColorMap[k]; });
      Object.keys(s.bgColors || {}).forEach((k) => { diyBgColorMap[k] = s.bgColors[k]; });
      // 字号同步：剥离窗口实时跟随主窗口逐格字号设置
      Object.keys(diyFontMap).forEach((k) => { delete diyFontMap[k]; });
      Object.keys(s.fonts || {}).forEach((k) => { diyFontMap[k] = s.fonts[k]; });
      diySelectedIdx.value = s.selectedIdx != null ? s.selectedIdx : null;
      if (s.title != null) diyTitle.value = s.title;
      // 辅助项外置状态联动：让剥离窗口与主窗口一致（并落盘，供本窗口模板直接读取）
      if (s.auxExternal != null) {
        diyAuxExternal.value = !!s.auxExternal;
        try { localStorage.setItem(DIY_AUX_EXTERNAL_KEY, diyAuxExternal.value ? '1' : '0'); } catch (e) {}
      }
      // 时间表与杂项费用联动：剥离窗口实时跟随主窗口的开关与数值
      if (s.timeEnabled != null && diyTimeEnabled) {
        diyTimeEnabled.value = !!s.timeEnabled;
        try { localStorage.setItem(DIY_TIME_KEY, s.timeEnabled ? '1' : '0'); } catch (e) {}
      }
      if (s.timeMode != null && diyTimeMode) {
        diyTimeMode.value = s.timeMode || 'inner';
        try { localStorage.setItem(DIY_TIME_MODE_KEY, diyTimeMode.value); } catch (e) {}
      }
      if (s.miscEnabled != null && diyMiscEnabled) {
        diyMiscEnabled.value = !!s.miscEnabled;
        try { localStorage.setItem(DIY_MISC_ENABLED_KEY, diyMiscEnabled.value ? '1' : '0'); } catch (e) {}
      }
      if (s.floorZero != null && diyFloorZero) {
        diyFloorZero.value = !!s.floorZero;
        try { localStorage.setItem(DIY_FLOOR_ZERO_KEY, diyFloorZero.value ? '1' : '0'); } catch (e) {}
      }
      if (Array.isArray(s.miscItems) && diyMisc) {
        diyMisc.value = JSON.parse(JSON.stringify(s.miscItems));
        try { localStorage.setItem(DIY_MISC_KEY, JSON.stringify(diyMisc.value)); } catch (e) {}
      }
    };
    if (isDetachWindow && window.__area) {
      // 剥离窗口：接收主窗口同步数据
      window.__area.onSync((s) => { applyDiySync(s); scheduleDetachFit(350); });
      // 剥离窗口：全屏“模糊加载遮蔽”——盖住弹出瞬间的比例闪烁，数据就位后再淡出
      const detachBoot = document.getElementById('boot-loading');
      if (detachBoot) {
        detachBoot.classList.remove('boot-leave');
        detachBoot.style.opacity = '1';
        setTimeout(() => { detachBoot.classList.add('boot-leave'); }, 1800);
        setTimeout(() => { try { detachBoot.remove(); } catch (e) {} }, 2400);
      }
      /* ---- 内容等比缩放：窗口缩放时，卡片内容按同样比例整体放大缩小 ---- */
      let detachBaseW = (window.innerWidth || 1000);
      let detachBaseH = (window.innerHeight || 800);
      const detachSel = detachKey === 'diy' ? '.diy-workstation-card'
                      : detachKey === 'compat' ? '.compat-card'
                      : '.detail-side-card';
      const applyDetachZoom = () => {
        const wrap = document.querySelector('.app-wrap');
        if (!wrap || !detachBaseW) return;
        wrap.style.transform = 'none';                    // 不再缩放整层，只缩放卡片本体
        const el = document.querySelector(detachSel);
        if (!el) return;
        // 兼容/详情窗口带“窗外”顶部边带：卡片保持原尺寸，不随窗口缩放
        if (detachKey === 'compat' || detachKey === 'detail') { el.style.transform = ''; return; }
        // 让卡片左上角固定贴住窗口内边距，从左上角向外等比缩放，绝不溢出裁切
        const k = Math.min(window.innerWidth / detachBaseW, window.innerHeight / detachBaseH);
        el.style.transform = 'scale(' + Math.max(0.2, k) + ')';
        el.style.transformOrigin = 'top left';
      };
      window.addEventListener('resize', applyDetachZoom);
      setTimeout(applyDetachZoom, 1800);
      // 剥离窗口：等卡片渲染稳定后，请求窗口贴合卡片尺寸（含需要的边带）
      const scheduleDetachFit = (delay) => {
        clearTimeout(scheduleDetachFit._t);
        scheduleDetachFit._t = setTimeout(() => {
          const el = document.querySelector(detachSel);
          if (!el) return;
          const bw = el.offsetWidth;      // offset 尺寸不受 transform 缩放影响，测量稳定
          const bh = el.offsetHeight;
          if (bw < 40 || bh < 30) return; // 尚未渲染好
          // 辅助项外置开启时：外置工具条在卡片上方，窗口高度要把它的高度算进去
          let topExtra = 0;
          if (detachKey === 'diy' && diyAuxExternal && diyAuxExternal.value) {
            const aux = document.querySelector('.diy-auxbar');
            if (aux) topExtra = aux.offsetHeight;
          }
          detachBaseW = bw + 12;          // 左右 6px 呼吸垫
          detachBaseH = bh + 12 + topExtra;
          window.__area.fit(detachKey, Math.round(detachBaseW), Math.round(detachBaseH));
          applyDetachZoom();
        }, delay);
      };
      // 打开剥离窗口后：先贴合一次卡片原始尺寸（之后随窗口缩放内容等比放大/缩小）
      setTimeout(() => scheduleDetachFit(1500), 300);
      // 窗内移动按钮：仅 DIY 配单表保留；兼容/详情的拖动按钮挂在窗口外的「卫星窗口」上
      if (detachKey !== 'compat' && detachKey !== 'detail') {
      // 剥离窗口：右上角「拖动按钮」→ 按住拖动整个窗口（不与内容操作冲突）
      const moveBtn = document.createElement('button');
      moveBtn.className = 'detach-move-btn';
      moveBtn.title = '按住拖动窗口';
      moveBtn.setAttribute('aria-label', '拖动窗口');
      moveBtn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3 L5 7 M3 5 H7 M19 3 L19 7 M17 5 H21 M5 17 L5 21 M3 19 H7 M19 17 L19 21 M17 19 H21 M12 7 V17 M7 12 H17"/></svg>';
      document.body.appendChild(moveBtn);
      let moveActive = null;
      moveBtn.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        try { moveBtn.setPointerCapture(ev.pointerId); } catch (e) {}
        moveActive = { sx: ev.screenX, sy: ev.screenY, lx: window.screenX, ly: window.screenY };
      });
      const onMoveMove = (ev) => {
        if (!moveActive) return;
        if (window.__area) window.__area.move({
          left: moveActive.lx + (ev.screenX - moveActive.sx),
          top: moveActive.ly + (ev.screenY - moveActive.sy)
        });
      };
      const onMoveUp = () => { moveActive = null; };
      window.addEventListener('pointermove', onMoveMove);
      window.addEventListener('pointerup', onMoveUp);
      window.addEventListener('pointercancel', onMoveUp);
      } // 窗内移动按钮仅 DIY 使用
      // 剥离窗口：不提供缩放（用户已决定固定卡片原始尺寸，仅可拖动位置）
    } else if (!isDetachWindow && window.__area) {
      // 主窗口：DIY 状态变化后防抖广播给剥离窗口
      const diySyncSerial = computed(() => JSON.stringify(collectDiySync()));
      let diySyncTimer = null;
      watch(diySyncSerial, () => {
        clearTimeout(diySyncTimer);
        diySyncTimer = setTimeout(() => { if (window.__area) window.__area.postSync(collectDiySync()); }, 200);
      });
      /* 区域剥离设置持久化：开关状态存本地，重启后自动重新打开剥离窗口 */
      const DETACH_STATE_KEY = 'diy_area_detach';
      try {
        const saved = JSON.parse(localStorage.getItem(DETACH_STATE_KEY) || '{}');
        if (saved && typeof saved === 'object') {
          Object.keys(detachItems).forEach((it) => { detachState[it.key] = !!saved[it.key]; });
        }
      } catch (e) {}
      watch(detachState, (v) => {
        try { localStorage.setItem(DETACH_STATE_KEY, JSON.stringify({ ...v })); } catch (e) {}
      }, { deep: true });
      // 辅助项外置一切换就立即落盘：保证新开的剥离窗口能读到正确状态（无需等设置面板“保存”）
      watch(() => diyAuxExternal.value, (v) => {
        try { localStorage.setItem(DIY_AUX_EXTERNAL_KEY, v ? '1' : '0'); } catch (e) {}
      });
      // 时间表 / 杂项费用 / 抹零 一切换就立即落盘（同样保证剥离窗口读到最新值）
      watch(() => diyTimeEnabled.value, (v) => { try { localStorage.setItem(DIY_TIME_KEY, v ? '1' : '0'); } catch (e) {} });
      watch(() => diyTimeMode.value, (v) => { try { localStorage.setItem(DIY_TIME_MODE_KEY, v || 'inner'); } catch (e) {} });
      watch(() => diyMiscEnabled.value, (v) => { try { localStorage.setItem(DIY_MISC_ENABLED_KEY, v ? '1' : '0'); } catch (e) {} });
      watch(() => diyFloorZero.value, (v) => { try { localStorage.setItem(DIY_FLOOR_ZERO_KEY, v ? '1' : '0'); } catch (e) {} });
      watch(diyMisc, (v) => { try { localStorage.setItem(DIY_MISC_KEY, JSON.stringify(v)); } catch (e) {} }, { deep: true });
      // 启动后稍候再按保存的状态打开剥离窗口（等界面就绪）
      setTimeout(() => {
        detachItems.forEach((it) => { if (detachState[it.key]) { try { window.__area.open(it.key); } catch (e) {} } });
      }, 1200);
      // 区域剥离开启时，主界面隐藏 DIY 配单表卡片（避免窗口内外重复显示同一张表）
      // 同时在原位置显示一个与本卡片一模一样大小的灰色占位框
      const syncDetachPlaceholder = () => {
        const card = document.querySelector('.diy-workstation-card');
        const ph = document.querySelector('.diy-detached-placeholder');
        if (!card || !ph) return;
        ph.style.width = card.offsetWidth + 'px';
        ph.style.height = card.offsetHeight + 'px';
        ph.style.left = card.offsetLeft + 'px';
        ph.style.top = card.offsetTop + 'px';
      };
      watch(() => detachState.diy, (v) => {
        document.body.classList.toggle('diy-detached', !!v);
        if (v) setTimeout(syncDetachPlaceholder, 120);   // 等隐藏生效后再对齐占位框
      }, { immediate: true });
      // 窗口尺寸变化时保持占位框贴合原卡片位置
      window.addEventListener('resize', () => { if (detachState.diy) setTimeout(syncDetachPlaceholder, 80); });
      // 剥离锁定：开着时除「右上角窗口按钮 / 区域剥离开关」外，所有点击拦截并提示
      const detachLockClick = (e) => {
        if (!document.body.classList.contains('diy-detached')) return;
        const t = (e.target && e.target.closest) ? e.target : null;
        const allowed = t && t.closest('.win-controls, .win-drag-region, .detach-rowline');
        if (allowed) return;
        e.preventDefault();
        e.stopPropagation();
        if (!document.body.classList.contains('diy-lock-tip')) {
          document.body.classList.add('diy-lock-tip');
          ElementPlus.ElMessage.warning('请先关闭「区域剥离」设置');
          setTimeout(() => document.body.classList.remove('diy-lock-tip'), 1200);
        }
      };
      document.addEventListener('click', detachLockClick, true);
      // 主窗口启动后主动推送一次完整状态，让剥离窗口拿齐内容并重新贴合卡片尺寸
      setTimeout(() => {
        try { if (window.__area) window.__area.postSync(collectDiySync()); } catch (e) {}
      }, 1800);
    }
    let diyMiscBackup = [];
    let diyMiscEnabledBackup = true;
    let diyAuxExternalBackup = false;
    let diyTimeEnabledBackup = false;
    let diyTimeModeBackup = 'inner';
    let diyFloorZeroBackup = false;
    let diyCompatVisibleBackup = true;
    let diyDetailVisibleBackup = true;
    const openDiyMisc = () => {
      diyMiscBackup = JSON.parse(JSON.stringify(diyMisc.value));
      diyMiscEnabledBackup = diyMiscEnabled.value;
      diyFloorZeroBackup = diyFloorZero.value;
      diyCompatVisibleBackup = diyCompatVisible.value;
      diyDetailVisibleBackup = diyDetailVisible.value;
      diyAuxExternalBackup = diyAuxExternal.value;
      diyTimeEnabledBackup = diyTimeEnabled.value;
      diyTimeModeBackup = diyTimeMode.value;
      applySavedDiyRowOrder();   // 打开设置时同步一次已缓存的自定义顺序，确保与本地一致
      diyMiscVisible.value = true;
      // 进入设置模式：清除工作台选中/编辑态并收回焦点，避免残留输入或选中
      if(diySelectedIdx.value !== null){ diySelectedIdx.value = null; diyEditing.value = false; }
      if(document.activeElement && document.activeElement.blur){ document.activeElement.blur(); }
    };
    // 回滚到打开前状态并关闭（放弃未保存改动）。自定义格式开关/顺序为即时持久化，不参与回滚
    const rollbackDiyMisc = () => {
      diyMisc.value = diyMiscBackup; diyMiscEnabled.value = diyMiscEnabledBackup; diyFloorZero.value = diyFloorZeroBackup;
      diyCompatVisible.value = diyCompatVisibleBackup; diyDetailVisible.value = diyDetailVisibleBackup; diyAuxExternal.value = diyAuxExternalBackup; diyTimeEnabled.value = diyTimeEnabledBackup; diyTimeMode.value = diyTimeModeBackup; diyMiscVisible.value = false;
    };
    // 当前设置是否相对"上一次保存状态"有变动（杂项列表按顺序深比较；自定义格式不参与检测）
    const hasDiyMiscUnsaved = () =>
      diyMiscEnabled.value !== diyMiscEnabledBackup ||
      diyFloorZero.value !== diyFloorZeroBackup ||
      diyCompatVisible.value !== diyCompatVisibleBackup ||
      diyDetailVisible.value !== diyDetailVisibleBackup ||
      diyAuxExternal.value !== diyAuxExternalBackup ||
      diyTimeEnabled.value !== diyTimeEnabledBackup ||
      diyTimeMode.value !== diyTimeModeBackup ||
      JSON.stringify(diyMisc.value) !== JSON.stringify(diyMiscBackup);
    const cancelDiyMisc = () => {
      if(hasDiyMiscUnsaved()){
        // 有未保存改动：弹窗让用户选择「保存并退出」或「不保存」
        ElementPlus.ElMessageBox.confirm('当前设置疑似未保存，是否保存或退出？', '提示', {
          type:'warning', lockScroll:false,
          confirmButtonText:'保存并退出', cancelButtonText:'不保存',
          confirmButtonClass:'diy-msgbox-confirm-outline',
          distinguishCancelAndClose:true
        }).then(() => { saveDiyMisc(); }).catch((action) => {
          // 「不保存」：放弃改动并关闭；点×/ESC：停留继续编辑
          if(action === 'cancel') rollbackDiyMisc();
        });
        return;
      }
      rollbackDiyMisc();
    };
    const saveDiyMisc = () => {
      localStorage.setItem(DIY_MISC_KEY, JSON.stringify(diyMisc.value));
      localStorage.setItem(DIY_MISC_ENABLED_KEY, diyMiscEnabled.value ? '1' : '0');
      localStorage.setItem(DIY_FLOOR_ZERO_KEY, diyFloorZero.value ? '1' : '0');
      localStorage.setItem(DIY_COMPAT_VISIBLE_KEY, diyCompatVisible.value ? '1' : '0');
      localStorage.setItem(DIY_DETAIL_VISIBLE_KEY, diyDetailVisible.value ? '1' : '0');
      localStorage.setItem(DIY_FORMAT_ENABLED_KEY, diyFormatEnabled.value ? '1' : '0');
      localStorage.setItem(DIY_AUX_EXTERNAL_KEY, diyAuxExternal.value ? '1' : '0');
      localStorage.setItem(DIY_TIME_KEY, diyTimeEnabled.value ? '1' : '0');
      localStorage.setItem(DIY_TIME_MODE_KEY, diyTimeMode.value)
      saveDiyRowOrder();
      // 同步已保存快照，作为下次"未保存检测"的比较基准
      diyMiscBackup = JSON.parse(JSON.stringify(diyMisc.value));
      diyMiscEnabledBackup = diyMiscEnabled.value;
      diyFloorZeroBackup = diyFloorZero.value;
      diyCompatVisibleBackup = diyCompatVisible.value;
      diyDetailVisibleBackup = diyDetailVisible.value;
      diyAuxExternalBackup = diyAuxExternal.value;
      diyTimeEnabledBackup = diyTimeEnabled.value;
      diyTimeModeBackup = diyTimeMode.value;
      diyMiscVisible.value = false;
    };
    const addDiyMisc = () => { diyMisc.value.push({ enabled:true, name:'杂项', mode:'wholeFixed', value:0 }); };
    const removeDiyMisc = (i) => { diyMisc.value.splice(i, 1); };
    // 设置模式：点击设置按钮开关（开启时进入设置模式；再次点击则检测未保存改动并提示保存/退出）
    const toggleDiyMisc = () => { diyMiscVisible.value ? cancelDiyMisc() : openDiyMisc(); };
    // 设置模式全局锁定：卡片开启时，除“顶部导航切换 / 设置卡片本身 / 设置按钮 / 下拉与弹层浮层”外，
    // 任何点击、文本编辑、表格选中、键盘操作一律拦截，并提示“正在设置模式，请退出”
    const MISC_ALLOW_SEL = '.top-tabs, .diy-misc-card, .diy-settings-btn, .diy-title, .win-controls, .win-drag-region, .el-popper, .el-message, .el-message-box, .el-dialog';
    const isMiscAllowedEl = (el) => el && el.closest && el.closest(MISC_ALLOW_SEL);
    // 仅对"可交互元素"拦截；点击页面空白/纯背景区域放行，不弹提示
    const isInteractiveEl = (el) => {
      if(!el || el.nodeType !== 1) return false;
      const tag = (el.tagName || '').toLowerCase();
      if(['input','textarea','button','select','a','label','summary'].includes(tag)) return true;
      if(el.closest('.el-button, .el-switch, .el-select, .el-input, .el-radio, .el-checkbox, .el-tabs__item, .nav-item, .lib-cat-chip, .diy-slot, .diy-suggest, [role="button"], [role="switch"], [role="tab"], [role="checkbox"], [role="radio"], [contenteditable="true"]')) return true;
      return false;
    };
    let lastMiscBlockTip = 0;
    const miscBlockTip = () => {
      const now = Date.now();
      if(now - lastMiscBlockTip > 1200){
        lastMiscBlockTip = now;
        ElementPlus.ElMessage.warning('正在设置模式，请退出');
      }
    };
    const onSettingsBlockClick = (e) => {
      if(!diyMiscVisible.value) return;
      const t = e.target;
      if(!t || t.nodeType !== 1 || isMiscAllowedEl(t)) return;
      if(!isInteractiveEl(t)) return;
      e.preventDefault();
      e.stopPropagation();
      miscBlockTip();
    };
    // 设置模式下禁止 mousedown 落到 DIY 区域：阻止输入框获得焦点、阻止单元格被选中
    const onSettingsBlockMouseDown = (e) => {
      if(!diyMiscVisible.value) return;
      const t = e.target;
      if(!t || t.nodeType !== 1 || isMiscAllowedEl(t)) return;
      if(!isInteractiveEl(t)) return;
      e.preventDefault();
      e.stopPropagation();
      miscBlockTip();
    };
    // 设置模式下禁止键盘输入/操作（设置卡片内部的输入除外）
    const onSettingsBlockKeyDown = (e) => {
      if(!diyMiscVisible.value) return;
      const active = document.activeElement;
      if(isMiscAllowedEl(active)) return;
      if(!active || active === document.body) return;
      e.preventDefault();
      e.stopPropagation();
      miscBlockTip();
    };
    // 切换到其他模块时自动退出设置模式
    watch(activePage, (v) => { if(v !== 'diy' && diyMiscVisible.value) diyMiscVisible.value = false; });
    // 已选硬件的数量总和（百分比型杂项用当前累计价；每件型用数量总和）
    const diyTotalQty = computed(() => {
      let q = 0;
      diySlots.forEach(s => { const p = diyBuild[s.key]; if(p && p.name) q += Number(p.qty) || 0; });
      diyCustomSlots.forEach(c => { const p = diyBuild[c.key]; if(p && p.name) q += Number(p.qty) || 0; });
      return q;
    });
    // 逐项计算杂项金额（每项相互独立，都以“所有硬件总价格”为基数，互不累加）：
    // wholeFixed=整机固定金额；wholePercent=整机百分比(按硬件总价)；partFixed=各硬件固定金额(按数量总和)；partPercent=各硬件百分比(按硬件总价)
    const diyMiscResult = computed(() => {
      const rows = [];
      // 杂项费用总开关：关闭时不计入任何杂项
      if(diyMiscEnabled.value){
        (diyMisc.value || []).forEach(m => {
          if(!m.enabled) return;
          let amt = 0;
          const mode = m.mode || 'wholeFixed';
          const v = Number(m.value) || 0;
          if(mode === 'wholePercent')  amt = diyStats.value.totalPrice * (v / 100);
          else if(mode === 'partFixed')  amt = diyTotalQty.value * v;
          else if(mode === 'partPercent') amt = diyStats.value.totalPrice * (v / 100);
          else                        amt = v;
          rows.push({ name: m.name || '杂项', amt });
        });
      }
      // misc = 杂项费用合计（不含硬件价）；开启抹零时去掉小数位（格子显示整数，不再有小数点）
      // total = 硬件的总价 + 杂项费用（与杂项格子里显示的数对应相加）
      const misc = diyFloorZero.value ? Math.floor(rows.reduce((s, r) => s + r.amt, 0)) : rows.reduce((s, r) => s + r.amt, 0);
      const total = diyStats.value.totalPrice + misc;
      return { rows, total, misc };
    });

    /* ---------- 桌面悬浮球：把 DIY 硬件总价实时同步到桌面小球（只读、不可关闭） ---------- */
    const pushFloatTotal = () => {
      if (!window.__float) return;
      try {
        window.__float.update({
          total: Number(diyStats.value.totalPrice) || 0,
          qty: diyTotalQty.value
        });
      } catch (e) {}
    };
    let floatPushTimer = 0;
    // 任一型号的数量/单价变化都重推（只算硬件，不含小计/杂项）
    watch([() => diyStats.value.totalPrice, () => diyTotalQty.value], () => {
      clearTimeout(floatPushTimer);
      floatPushTimer = setTimeout(pushFloatTotal, 60);
    });
    onMounted(() => { setTimeout(pushFloatTotal, 600); });

    // 高亮关键词：将 name 中与 query 匹配的片段用红色 <span> 包裹（大小写不敏感）
    const highlightKeyword = (name, query) => {
      if(!query) return name;
      const q = String(query).trim();
      if(!q) return name;
      const regex = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      return String(name).replace(regex, '<span style="color:#f56c6c;font-weight:500;">$1</span>');
    };

    // 搜索建议：仅当有输入时返回结果，空输入不显示下拉
    const fetchDiySuggestions = (catKey, query, cb) => {
      // 只查第二层商家报价库中 status='on'（上架）的条目
      // catKey = 9个固定槽分类之一，或custom（自定义冗余槽=查全部10分类）
      const q = String(query||'').trim();
      if (!q) return cb([]);
      const qLower = q.toLowerCase();
      let src = merchantQuotes.value.filter(qo => qo.status === 'on');
      if (catKey !== 'custom'){
        src = src.filter(qo => qo.catKey === catKey);
      }
      const matches = src.map(qo => {
        // 匹配打分：商家型号名包含 → 高分，基础型号名包含 → 中，品牌包含→低
        let score = 0;
        const mm = String(qo.merchantModel||'').toLowerCase();
        const bm = String(qo.baseModel||'').toLowerCase();
        const br = String(qo.brand||'').toLowerCase();
        if (mm === qLower) score += 50;
        else if (mm.includes(qLower)) score += 25;
        if (bm && bm.includes(qLower)) score += 15;
        if (br && br.includes(qLower)) score += 5;
        if (!score) return null;
        // 回传结构：id=报价记录id，name=优先商家型号+括号基础型号，price=报价价格
        const dispName = qo.merchantModel && qo.baseModel && qo.merchantModel !== qo.baseModel
          ? `${qo.merchantModel} (${qo.baseModel})`
          : (qo.merchantModel || qo.baseModel || '');
        // 【联动补丁】模板里的 diy-suggest-name 用 highlightedName 渲染标红，需同时返回 matchScore
        return {
          id: qo.id,
          name: dispName,
          price: qo.price,
          score: score,
          matchScore: score,
          highlightedName: highlightKeyword(dispName, q),
          rawQuote: qo,
          catKey: qo.catKey
        };
      }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,100);
      cb(matches);
    };

    // 选中建议项（来自配件库）
    const onDiySelect = (catKey, item) => {
      diyBuild[catKey] = { id: item.id, name: item.name, price: item.price, qty: 1 };
      saveDiyBuild();
    };

    // 输入框内容变化：非空即视为临时型号（不录入配件库），空则清除
    const onDiyInput = (catKey) => {
      const val = (diySearch[catKey] || '').trim();
      if(val){
        if(diyBuild[catKey]){
          // 名称与库选型号不一致时，解除关联并清空价格
          if(diyBuild[catKey].id && val !== diyBuild[catKey].name){
            diyBuild[catKey].id = null;
            diyBuild[catKey].price = 0;
          }
          diyBuild[catKey].name = val;
          // 型号名称输入了内容，数量自动先变成1（原本为0/空时）
          if(!diyBuild[catKey].qty) diyBuild[catKey].qty = 1;
        }else{
          diyBuild[catKey] = { id: null, name: val, price: 0, qty: 1 };
        }
        saveDiyBuild();
      }else{
        if(diyBuild[catKey]){
          delete diyBuild[catKey];
          saveDiyBuild();
        }
      }
    };

    // 确认临时型号：输入框失焦/回车时触发，确保首尾空格清理后写回
    const confirmDiyTempName = (catKey) => {
      const val = (diySearch[catKey] || '').trim();
      diySearch[catKey] = val;
      if(val){
        if(diyBuild[catKey]){
          // 名称与库选型号不一致时，解除关联并清空价格
          if(diyBuild[catKey].id && val !== diyBuild[catKey].name){
            diyBuild[catKey].id = null;
            diyBuild[catKey].price = 0;
          }
          diyBuild[catKey].name = val;
          // 型号名称有内容时，数量自动先变成1（原本为0/空时）
          if(!diyBuild[catKey].qty) diyBuild[catKey].qty = 1;
          saveDiyBuild();
        }
      }else{
        // 型号为空时清除整条记录
        if(diyBuild[catKey]){
          delete diyBuild[catKey];
          saveDiyBuild();
        }
      }
    };

    // 数量输入：允许空值中间态，仅过滤非数字；未选型号(显示0)的行也可直接填写
    const onDiyQtyInput = (catKey, e) => {
      ensureDiyEntry(catKey);
      const raw = e.target.value.replace(/[^\d]/g, '');
      diyBuild[catKey].qty = raw === '' ? '' : parseInt(raw, 10);
      e.target.value = raw;
    };
    // 数量失焦：规范化并保存（输入 0 就保持 0，不再强制最小 1；空则归 0）
    const onDiyQtyBlur = (catKey, e) => {
      ensureDiyEntry(catKey);
      const raw = String(diyBuild[catKey].qty).replace(/[^\d]/g, '');
      const num = raw ? parseInt(raw, 10) : 0;
      diyBuild[catKey].qty = num;
      if(e && e.target) e.target.value = num;
      saveDiyBuild();
    };

    // 参考价格编辑状态标记
    const priceEditingKey = ref('');
    // 统一价格格式化：整数每三位用逗号分隔（如 1,299），与合计行一致
    const formatPriceNum = (n) => {
      const num = Number(n);
      if(isNaN(num)) return '0';
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };
    // 数量显示：未选型号(显示0)的行也显示数字，可直接编辑
    const diyQtyDisplay = (catKey) => {
      const p = diyBuild[catKey];
      if(!p) return '0';
      if(p.qty === '') return '';
      if(p.qty === undefined || p.qty === null) return '0';
      return String(p.qty);
    };
    // 参考价格显示：编辑中显示纯数字，失焦显示千位分隔符（与合计行格式一致）；未选型号(显示0)也可编辑
    const formatPriceDisplay = (catKey) => {
      const p = diyBuild[catKey];
      if(!p || p.price === '' || p.price === undefined || p.price === null) return '0';
      if(priceEditingKey.value === catKey) return String(p.price); // 编辑中：显示单价（纯数字）
      // 失焦：显示 数量 × 单价（该行总价），随数量自动更新
      return formatPriceNum(Number(p.qty || 0) * Number(p.price || 0));
    };

    // 参考价格是否可编辑：型号名称无内容时禁止修改价格
    const diyPriceDisabled = (key) => {
      const p = diyBuild[key];
      return !(p && String(p.name || '').trim());
    };
    // 价格编辑守卫：无型号名时拦截并提示（带短防抖，避免连续回车刷屏）
    let lastPriceGuardTip = 0;
    const diyPriceGuard = (key) => {
      if(!diyPriceDisabled(key)) return false;
      const now = Date.now();
      if(now - lastPriceGuardTip > 1200){
        lastPriceGuardTip = now;
        ElementPlus.ElMessage.warning('未选择型号，不可编辑价格');
      }
      return true;
    };
    // 参考价格实时输入：允许空值中间态，仅过滤非数字（纯整数，无小数点）
    const onDiyPriceInput = (catKey, e) => {
      ensureDiyEntry(catKey);
      const raw = String(e.target.value).replace(/[^\d]/g, '');
      diyBuild[catKey].price = raw === '' ? '' : raw;
      e.target.value = raw;
    };
    // 价格聚焦：切换为纯数字显示便于编辑（型号名称未填时禁止聚焦编辑）
    const onDiyPriceFocus = (catKey, e) => {
      ensureDiyEntry(catKey);
      if(diyPriceGuard(catKey)){ priceEditingKey.value = ''; if(e && e.target){ e.target.blur(); } return; }
      priceEditingKey.value = catKey;
      const p = diyBuild[catKey];
      if(e && e.target) e.target.value = (p && p.price !== '' && p.price !== undefined) ? String(p.price) : '0';
    };
    // 价格失焦：规范化单价并保存，显示 数量 × 单价（该行总价）
    const onDiyPriceBlur = (catKey, e) => {
      priceEditingKey.value = '';
      ensureDiyEntry(catKey);
      const num = parseInt(String(diyBuild[catKey].price).replace(/[^\d]/g, ''), 10);
      diyBuild[catKey].price = isNaN(num) ? 0 : num;
      const p = diyBuild[catKey];
      if(e && e.target) e.target.value = formatPriceNum(Number(p.qty || 0) * Number(p.price || 0));
      saveDiyBuild();
    };

    // 回车确认：清理首尾空格写入、失焦并关闭下拉
    const onDiyEnter = (e, slotKey) => {
      if(slotKey) confirmDiyTempName(slotKey);
      if(e && e.target) e.target.blur();
    };

    // 型号联想下拉（diy-suggest-popper）当前是否打开且有候选列表
    const isDiySuggestVisible = () => {
      const candidates = document.querySelectorAll('.diy-suggest-popper, .el-autocomplete-suggestion');
      for(const el of candidates){
        const cs = getComputedStyle(el);
        if(cs.display === 'none' || cs.visibility === 'hidden') continue;
        const rect = el.getBoundingClientRect();
        if(rect.width <= 1 || rect.height <= 1) continue;
        const list = el.querySelector('.el-autocomplete-suggestion__list');
        if(list && list.children.length > 0) return true;
      }
      return false;
    };

    // 方向键：阻止越界循环（到底不再下滚到顶，到顶不再上滚到底）
    const onDiyAutocompleteKeydown = (e) => {
      if(e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      // 找到当前可见弹层：Element Plus 2.x 的 el-autocomplete 外层是 .diy-suggest-popper，弹层被挂载到 body 下，
      // display:none 或 visibility:hidden 时视为隐藏。getComputedStyle 比 offsetParent 更靠谱（fixed 定位时 offsetParent = null）
      let list = null;
      const candidates = document.querySelectorAll('.diy-suggest-popper, .el-autocomplete-suggestion');
      for(const el of candidates){
        const cs = getComputedStyle(el);
        if(cs.display === 'none' || cs.visibility === 'hidden') continue;
        const rect = el.getBoundingClientRect();
        if(rect.width <= 1 || rect.height <= 1) continue;
        const found = el.classList.contains('el-autocomplete-suggestion')
          ? el.querySelector('.el-autocomplete-suggestion__list')
          : el.querySelector('.el-autocomplete-suggestion__list');
        if(found){ list = found; break; }
      }
      if(!list) return;
      const items = Array.from(list.querySelectorAll('li'));
      if(items.length === 0) return;
      // Element Plus 2.x 的高亮 class：早期版本是 hovered，新的版本是 highlighted，两个都查兜底
      const cur = items.findIndex(li => li.classList.contains('highlighted') || li.classList.contains('hovered'));
      if(e.key === 'ArrowDown'){
        if(cur === items.length - 1){
          // 已经到底 → 阻止默认和后面所有监听（含 el-autocomplete 内部的 wrap 循环逻辑）
          e.preventDefault();
          e.stopPropagation();
          if(e.stopImmediatePropagation) e.stopImmediatePropagation();
          return;
        }
      }else{
        // ArrowUp：高亮在第 0 项 或 还没有高亮（cur=-1）→ 阻止向上回跳到末尾
        if(cur <= 0){
          e.preventDefault();
          e.stopPropagation();
          if(e.stopImmediatePropagation) e.stopImmediatePropagation();
          return;
        }
      }
    };

    // ===== DIY工作台单元选中/编辑交互 =====
    // 选择单元格：如果当前选中其他单元格且在编辑中，先退出编辑
    const selectDiyCell = (idx) => {
      if(!(idx >= 0 && idx < DIY_CELLS.length)) return;
      // 如果正在编辑其他格，先退出
      if(diyEditing.value && diySelectedIdx.value !== null && diySelectedIdx.value !== idx){
        exitDiyEditing(diySelectedIdx.value, { save: true, blur: true });
      }
      diySelectedIdx.value = idx;
      diyEditing.value = false;
      // 把焦点交给卡片容器（让方向键能被卡片级 keydown 接收）
      if(diyWorkstationEl.value) diyWorkstationEl.value.focus({ preventScroll: true });
    };
    // 退出编辑模式：blur当前input，保留选中态
    const exitDiyEditing = (idx, opts = {}) => {
      const el = getDiyCellInputEl(idx);
      if(opts.blur && el){
        // 触发blur让原来的 @blur 保存逻辑跑一次
        el.blur();
      }
      diyEditing.value = false;
      if(diyWorkstationEl.value) diyWorkstationEl.value.focus({ preventScroll: true });
    };
    // 进入编辑模式：focus并全选文本
    const enterDiyEditing = (idx) => {
      const cell = DIY_CELLS[idx];
      if(!cell) return;
      // 型号名称未填时参考价格禁止编辑：回车不进入编辑态并提示
      if(cell.field === 'price' && diyPriceGuard(cell.key)) return;
      diyEditing.value = true;
      nextTick(() => {
        const el = getDiyCellInputEl(idx);
        if(!el) return;
        el.focus({ preventScroll: true });
        try{ el.select && el.select(); }catch(_){}
      });
    };

    // 单元格 mousedown：所有单元格统一"单击选中、回车进入编辑"；
    // 阻止默认聚焦到 input，避免未选中直接进入编辑态（选中后按回车才会聚焦输入框）
    const onDiyCellMouseDown = (idx, event) => {
      const cell = DIY_CELLS[idx];
      // 数量/价格/标签等输入列：即使未选型号(显示0)也要确保行对象存在，供回车后输入写入
      if(cell && cell.field !== 'name'){
        ensureDiyEntry(cell.key);
      }
      if(event){ event.preventDefault(); event.stopPropagation(); }
      selectDiyCell(idx);
    };
    // 焦点守卫：非编辑态下输入框意外获得焦点时（点击/组件内部 focus 时序），把焦点还给工作台，
    // 保证"单击选中、回车编辑"的交互不被绕过（未进编辑态不允许直接打字）
    const guardDiyFocus = () => {
      if(diyEditing.value && diySelectedIdx.value !== null) return;
      const ae = document.activeElement;
      if(ae && diyWorkstationEl.value && ae !== diyWorkstationEl.value && diyWorkstationEl.value.contains(ae)){
        diyWorkstationEl.value.focus({ preventScroll: true });
      }
    };
    // 表格级 mousedown：点了非 cell 空白不影响选中
    const onDiyTableMouseDown = (e) => {
      // 如果点到的是某个 td[data-diy-cell]，上面已经 stop 了，这里只会 catch 空白/表头
      // 保留选中态，不做清除
    };
    // 单元格回车：切换编辑/非编辑
    const onDiyCellEnter = (idx, event, slotKey) => {
      // 若当前没选中这个格子（可能性极低），先选中
      if(diySelectedIdx.value !== idx){
        diySelectedIdx.value = idx;
      }
      if(!diyEditing.value){
        // 选中态 → 进入编辑
        enterDiyEditing(idx);
        if(event){ event.preventDefault(); event.stopPropagation(); }
      }else{
        // 编辑态 → 退出编辑（保留选中态），同时执行一次原有的回车保存
        // 原 onDiyEnter / confirmDiyTempName / customLabel 保存
        const cell = DIY_CELLS[idx];
        if(cell){
          if(cell.field === 'name' && cell.rowKind === 'fixed'){
            confirmDiyTempName(cell.key);
          }else if(cell.field === 'name' && cell.rowKind === 'custom'){
            onDiyCustomNameBlur(cell.key);
          }else if(cell.field === 'name' && (cell.rowKind === 'subtotal' || cell.rowKind === 'total')){
            saveDiyBuild();
          }else if(cell.field === 'label' && cell.rowKind === 'custom'){
            onDiyCustomLabelInput(cell.key);
          }else if(cell.field === 'label'){
            saveDiyBuild();
          }else if(cell.field === 'qty'){
            onDiyQtyBlur(cell.key, { target: getDiyCellInputEl(idx) });
          }else if(cell.field === 'price'){
            onDiyPriceBlur(cell.key, { target: getDiyCellInputEl(idx) });
          }
        }
        exitDiyEditing(idx, { save: false, blur: true });
        if(event){ event.preventDefault(); event.stopPropagation(); }
      }
    };

    // 方向键导航：基于选中态时（未进入编辑）在DIY_CELLS矩阵中上下左右移动
    const navigateDiyCell = (dir) => {
      if(diySelectedIdx.value === null) return;
      const curIdx = diySelectedIdx.value;
      const cur = DIY_CELLS[curIdx];
      if(!cur) return;
      // 行内可编辑字段序列：fixed 行 [型号,数量,价格]，custom 行 [标签,型号,数量,价格]
      const rowFields = (r) => r.kind === 'custom' ? ['label','name','qty','price'] : ['name','qty','price'];
      const fieldIdx = (r, f) => {
        if(f === 'label') return r.labelIdx;
        if(f === 'name')  return r.nameIdx;
        if(f === 'qty')   return r.qtyIdx;
        if(f === 'price') return r.priceIdx;
        return undefined;
      };
      // 按当前显示顺序（而非默认顺序）定位：当前选中格属于 diyDisplayRows 的哪一行
      const displayRows = diyDisplayRows.value;
      let rowPos = -1;
      for(let i = 0; i < displayRows.length; i++){
        const rw = displayRows[i];
        const keys = [];
        if(typeof rw.labelIdx === 'number') keys.push(rw.labelIdx);
        if(typeof rw.nameIdx  === 'number') keys.push(rw.nameIdx);
        if(typeof rw.qtyIdx   === 'number') keys.push(rw.qtyIdx);
        if(typeof rw.priceIdx === 'number') keys.push(rw.priceIdx);
        if(keys.indexOf(curIdx) >= 0){ rowPos = i; break; }
      }
      let nextIdx = curIdx;
      if(dir === 'up' || dir === 'down'){
        const step = dir === 'up' ? -1 : 1;
        if(rowPos >= 0){
          const targetPos = rowPos + step;
          if(targetPos < 0) return;                 // 首行之上，不动
          if(targetPos >= displayRows.length){      // 末行之下 → 进入小计行
            if(dir === 'down') nextIdx = 43;
            return;
          }
          const target = displayRows[targetPos];
          // 自定义行的"标签"列在 fixed 行上不存在，跨类时降级到型号列
          let f = cur.field;
          if(f === 'label' && target.kind === 'fixed') f = 'name';
          const fi = fieldIdx(target, f);
          if(fi === undefined || fi === null) return;
          nextIdx = fi;
        }else if(cur.rowKind === 'subtotal'){      // 小计行：上→末行型号；下→合计行
          if(dir === 'up'){
            const target = displayRows[displayRows.length - 1];
            const fi = fieldIdx(target, 'name');
            if(fi === undefined || fi === null) return;
            nextIdx = fi;
          }else{ nextIdx = 44; }
        }else if(cur.rowKind === 'total'){         // 合计行：上→小计行；下→不动
          if(dir === 'up'){ nextIdx = 43; } else { return; }
        }
      }else{ // left / right：在同一显示行内按列左右移动，越行边界时跨到相邻显示行
        if(rowPos >= 0){
          const row = displayRows[rowPos];
          const fields = rowFields(row);
          const ci = fields.indexOf(cur.field);
          if(ci < 0) return;
          if(dir === 'left'){
            if(ci > 0){
              const fi = fieldIdx(row, fields[ci - 1]);
              if(fi !== undefined && fi !== null) nextIdx = fi;
            }else if(rowPos > 0){                // 行首 → 上一显示行的最后一格
              const prev = displayRows[rowPos - 1];
              const pf = rowFields(prev);
              const fi = fieldIdx(prev, pf[pf.length - 1]);
              if(fi !== undefined && fi !== null) nextIdx = fi;
            } else return;
          }else{ // right
            if(ci < fields.length - 1){
              const fi = fieldIdx(row, fields[ci + 1]);
              if(fi !== undefined && fi !== null) nextIdx = fi;
            }else if(rowPos < displayRows.length - 1){ // 行末 → 下一显示行的第一格
              const nx = displayRows[rowPos + 1];
              const fi = fieldIdx(nx, rowFields(nx)[0]);
              if(fi !== undefined && fi !== null) nextIdx = fi;
            } else return;
          }
        }else{ nextIdx = curIdx; }  // 小计/合计行单格，左右不移动
      }
      if(nextIdx !== curIdx && nextIdx !== undefined && nextIdx !== null){
        diySelectedIdx.value = nextIdx;
      }
    };
    // 工作台卡片级 keydown：选中态+非编辑时，方向键换格、回车进入编辑
    const onDiyWorkstationKeydown = (e) => {
      // 用户正在操作页面级弹层（型号联想下拉 / 弹窗等）时，不接管方向键
      if(e.target && e.target.closest && e.target.closest('.el-popper, .el-dialog, .el-message-box, .el-select__popper')) return;
      // 型号联想下拉打开且有候选项时：方向键 / 回车交给下拉框做高亮选择，不移动表格选中
      if((e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') && isDiySuggestVisible()) return;
      const cellEl = (e.target && e.target.closest) ? e.target.closest('[data-diy-cell]') : null;
      const ARROW_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      // 编辑状态下方向键不移动选中框：留给输入框做文本光标移动；提交（Enter/失焦）后方向键才导航
      if(diyEditing.value) return;
      // 选中态意外丢失但焦点还在格子里：以当前格子为起点恢复
      if(diySelectedIdx.value === null){
        if(!cellEl || String(cellEl.getAttribute('data-diy-cell')) === 'undefined') return;
        diySelectedIdx.value = Number(cellEl.getAttribute('data-diy-cell'));
      }
      if(diySelectedIdx.value === null) return;
      if(e.key === 'Enter'){
        e.preventDefault();
        enterDiyEditing(diySelectedIdx.value);
        return;
      }
      if(e.key === 'ArrowLeft') { e.preventDefault(); navigateDiyCell('left');  return; }
      if(e.key === 'ArrowRight'){ e.preventDefault(); navigateDiyCell('right'); return; }
      if(e.key === 'ArrowUp')   { e.preventDefault(); navigateDiyCell('up');    return; }
      if(e.key === 'ArrowDown'){
        e.preventDefault();
        const prev = diySelectedIdx.value;
        navigateDiyCell('down');
        // 兜底保险：仅当“导航没移动、且原位置就在最后一行”时才强制进小计行
        // （避免把“刚到达最后一行”误判成卡住，否则会跳过第13行）
        const cur = diySelectedIdx.value;
        if(cur === prev && cur !== null){
          const rowsV = diyDisplayRows.value;
          if(rowsV && rowsV.length){
            const last = rowsV[rowsV.length - 1];
            const lastKeys = [last.labelIdx, last.nameIdx, last.qtyIdx, last.priceIdx]
              .filter((v) => typeof v === 'number');
            if(lastKeys.indexOf(cur) >= 0) diySelectedIdx.value = 43;
          }
        }
        return;
      }
    };
    // 点击工作台外区域 → 清除选中态 + 退出编辑
    const onDiyOutsideMouseDown = (e) => {
      if(activePage.value !== 'diy') return;
      // 点击兼容校验卡片 / 型号详情卡片 / 图片大图层内部 → 不触发选中态退出
      // （图片大图层是 teleport 到 body 的，物理上不在卡片里，必须单独放行，否则按下即清空选中、卡片连带卸载）
      if(e.target && e.target.closest){
        const t = e.target.closest('.compat-card, .detail-side-card, .pie-viewer');
        if(t) return;
      }
      const host = diyWorkstationEl && diyWorkstationEl.value;
      if(!host) return;
      if(host.contains(e.target)) return; // 工作台内部，不清除
      // 若当前处于编辑态，先退出（触发原有的blur保存）
      if(diyEditing.value && diySelectedIdx.value !== null){
        exitDiyEditing(diySelectedIdx.value, { save: true, blur: true });
      }
      diySelectedIdx.value = null;
      diyEditing.value = false;
    };
    // 下拉（v2-base-popper）滚动到底/顶后，阻止继续滚到背后页面（滚动链）
    const preventVerifyScrollChain = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const popper = t.closest('.v2-base-popper');
      if (!popper) return;
      // 从事件目标向上找第一个真实可滚动的容器，判断是否在边界
      let node = t;
      while (node && node !== document && node !== popper){
        if (node.scrollHeight > node.clientHeight){
          const atTop = node.scrollTop <= 0;
          const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
          if ((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atBottom)){
            e.preventDefault(); // 停下，不传给页面
          }
          return;
        }
        node = node.parentElement;
      }
    };
    onMounted(() => {
      document.addEventListener('mousedown', onDiyOutsideMouseDown, true);
      document.addEventListener('wheel', preventVerifyScrollChain, { capture:true, passive:false });
      document.addEventListener('click', onSettingsBlockClick, true);
      document.addEventListener('mousedown', onSettingsBlockMouseDown, true);
      document.addEventListener('keydown', onSettingsBlockKeyDown, true);
      nextTick(() => fitSubtotalLabel()); // 页面加载后小计行标签自适配（内容长时换行/缩字）
    });
    onBeforeUnmount(() => {
      document.removeEventListener('mousedown', onDiyOutsideMouseDown, true);
      document.removeEventListener('wheel', preventVerifyScrollChain, { capture:true });
      document.removeEventListener('click', onSettingsBlockClick, true);
      document.removeEventListener('mousedown', onSettingsBlockMouseDown, true);
      document.removeEventListener('keydown', onSettingsBlockKeyDown, true);
    });

    // 输入框失焦：确认临时型号（清理空格）
    const onDiyNameBlur = (catKey) => {
      confirmDiyTempName(catKey);
    };

    // 点击clearable的清除按钮
    const onDiyClear = (catKey) => {
      delete diyBuild[catKey];
      diySearch[catKey] = '';
      saveDiyBuild();
    };

    loadDiyBuild();

    /* ================================================================
     * 表单校对区块 —— 第二层商家报价库（diy_merchant_quotes）+ 校对缓冲池（diy_quote_pending）
     * ================================================================ */
    const PENDING_KEY = 'diy_quote_pending';
    const QUOTES_KEY  = 'diy_merchant_quotes';
    const MATCH_THRESHOLD_AUTO = 95;  // ≥95分自动通过（强匹配等级，要求完全一致）

    // —— 分类关键词库（用于自动从型号名识别catKey）
    const CAT_KEYWORD_MAP = {
      cpu:    ['i3','i5','i7','i9','ultra 5','ultra 7','ultra 9','ultra5','ultra7','ultra9','r3','r5','r7','r9','ryzen','速龙','celeron','pentium','xeon','epyc','threadripper'],
      gpu:    ['rtx','gtx','radeon','rx','vga','显卡','nvidia','geforce','rx vega','arc'],
      mb:     ['主板','b760','b650','z790','x670','h610','a620','z690','b550','x570','am5','am4','lga1700','lga1200','lga115x','socket','chipset','b450','b350','x470','x370','h510','h410','b660','z590'],
      ram:    ['ddr5','ddr4','ddr3','内存','memory','ram','mhz','cl16','cl18','cl14','cl20','cl22','v-color','金百达','芝奇','海盗船','英睿达','金士顿','光威','海力士','adata','威刚','宇瞻'],
      ssd:    ['固态硬盘','ssd','nvme','m.2','pcie 4.0','pcie 5.0','sata','机械硬盘','hdd','硬盘','7200rpm','5400rpm','tb','sn770','sn850','980 pro','990 pro','致态','rc20','kc3000','铠侠','西数','希捷','三星','solidigm','爱国者','梵想','朗科','金百达'],
      psu:    ['电源','w','watt','80plus','金牌','铜牌','银牌','白牌','钛金','全模组','半模组','非模组','atx 3.0','pcie 5.0','sf','hxf','rmx','rm','vgg','cv','prime','rog strix','tuf gaming','全汉','海韵','振华','航嘉','长城','鑫谷'],
      cooler: ['散热器','风冷','水冷','散热','120冷排','240冷排','280冷排','360冷排','420冷排','塔式','下压式','单塔','双塔','利民','雅浚','瓦尔基里','九州风神','猫头鹰','海盗船','恩杰','be quiet!','frozen magic','frozen magic ii','pa','fc','fs','scythe','thermalright'],
      fan:    ['风扇','fan','120mm','140mm','200mm','3000转','rpm','c12','c14','c140125','p12','p14','联力','积木风扇','霓彩线','磁悬浮','静趣','无框'],
      case:   ['机箱','中塔','全塔','itx','matx','eatx','mini tower','mid tower','full tower','海景房','侧透','atx机箱','sfx机箱','联力','海盗船','追风者','分型工艺','be quiet!','乔思伯','爱国者','先马','鑫谷','长城'],
      acc:    ['硅脂','导热膏','延长线','机箱风扇集线器','集线器','hub','rgb控制器','风扇控制器','pwm','sata线','硬盘线','模组线','显卡支架','螺丝刀','扎带','配件','ac','配件包','转接线','nvme转pcie','m.2转pcie','显示器支架','线缆','pcie延长线','usb hub','读卡器']
    };
    const CAT_LABEL_TO_KEY = { CPU:'cpu', 显卡:'gpu', 主板:'mb', 内存:'ram', 硬盘:'ssd', 电源:'psu', 散热:'cooler', 散热器:'cooler', 风扇:'fan', 机箱:'case', 配件:'acc', 杂项:'acc' };
    for (const c of categories) CAT_LABEL_TO_KEY[c.label] = c.key;

    // —— 兼容列名映射（宽松识别）
    const COLUMN_ALIASES = {
      cat:        ['硬件','分类','类别','cat','catkey','category','kind','type','硬件分类','配件分类'],
      merchantModel: ['型号名称','型号','名称','model','品名','商品名称','产品名称','sku','sku名称','物料名称','料号名称'],
      brand:      ['品牌','brand','厂商','制造商','牌子'],
      price:      ['价格','单价','售价','进价','报价','price','amount','成本','批发价','进货价','单价(元)','单价¥'],
      remark:     ['备注','remark','note','说明','备注信息','特殊说明','comment','注释']
    };

    // 把任意表头映射到标准列
    function resolveColumnHeaders(headerRow){
      const resolved = { cat:null, merchantModel:null, brand:null, price:null, remark:null, extra:{} };
      const normalize = (s)=> String(s).trim().toLowerCase().replace(/[\s_-]+/g,'');
      headerRow.forEach((h, idx) => {
        const n = normalize(h);
        if (!n) { resolved.extra[idx] = String(h).trim(); return; }
        let matched = null;
        // 第一轮：精确匹配（标准化后完全相等）
        for (const [std, aliases] of Object.entries(COLUMN_ALIASES)){
          if (aliases.some(a => normalize(a) === n)){ matched = std; break; }
        }
        // 第二轮：包含匹配（表头包含关键词或被关键词包含，取最长命中）
        if (!matched){
          let best = null, bestLen = 0;
          for (const [std, aliases] of Object.entries(COLUMN_ALIASES)){
            for (const a of aliases){
              const na = normalize(a);
              if (!na) continue;
              if ((n.includes(na) || na.includes(n)) && na.length > bestLen){ best = std; bestLen = na.length; }
            }
          }
          matched = best;
        }
        if (matched){ resolved[matched] = idx; }
        else { resolved.extra[idx] = String(h).trim(); }
      });
      return resolved;
    }

    // 从型号名识别分类
    function detectCatFromName(nameStr, brandHint){
      if (!nameStr) return null;
      const n = String(nameStr).toLowerCase();
      const score = {};
      let best = null, bestCount = 0;
      for (const [cat, kws] of Object.entries(CAT_KEYWORD_MAP)){
        let c = 0;
        for (const kw of kws) if (n.includes(kw.toLowerCase())) c++;
        if (c) score[cat] = c;
      }
      // 品牌提示强识别
      if (brandHint){
        const b = String(brandHint).toLowerCase();
        if (/amd|intel/.test(b) && n.match(/(i[3579]|ultra|ryzen|r[3579]|celeron|pentium|xeon)/)) score.cpu = (score.cpu||0)+5;
        if (/nvidia|七彩虹|影驰|华硕|微星|技嘉|蓝宝石|撼讯|铭瑄|盈通|索泰|映众/.test(b)) score.gpu = (score.gpu||0)+5;
        if (/芝奇|海盗船|英睿达|金士顿|金百达|威刚|光威|海力士|宇瞻|adata|team|十铨/.test(b)) score.ram = (score.ram||0)+5;
        if (/三星|西数|希捷|致态|铠侠|爱国者|梵想|朗科|金百达|solidigm/.test(b)) score.ssd = (score.ssd||0)+5;
        if (/海韵|振华|全汉|航嘉|长城|鑫谷|海盗船|安钛克|恩杰|分型工艺/.test(b)) score.psu = (score.psu||0)+5;
      }
      for (const [k,v] of Object.entries(score)){
        if (v > bestCount){ bestCount = v; best = k; }
      }
      return best;
    }

    // —— 强匹配优先算法（按"核心等/品牌等/版本等"3 维等级判定，替代单一加权打分）

    // 品牌→别名映射表（中英文都支持，剥离时按长度降序匹配，避免"ROG Strix"被"ROG"先吃掉）
    const BRAND_ALIASES = {
      '华硕': ['asus prime','rog strix','rog maximus','rog crosshair','tuf gaming','proart creator','proart','asus','rog','华硕'],
      '微星': ['meg','mpg','mag','mpower','prestige','project zero','gaming plus','msi','微星'],
      '技嘉': ['aero','aorus','gaming','eagle','ud','gigabyte','技嘉'],
      '七彩虹': ['colorful','cvn','igame','battle-ax','battle','战斧','七彩虹'],
      '华擎': ['asrock','华擎'],
      '影驰': ['galax','影驰'],
      '映泰': ['biostar','映泰'],
      '恩杰': ['nzxt','恩杰'],
      '索泰': ['zotac','索泰'],
      '盈通': ['yeston','盈通'],
      '蓝宝石': ['sapphire','蓝宝石'],
      '撼讯': ['powercolor','vaermor','撼讯'],
      '讯景': ['xfx','讯景'],
      '瀚铠': ['vastarmor','瀚铠'],
      '耕升': ['gainward','耕升'],
      '映众': ['inno3d','映众'],
      'AMD': ['amd radeon','radeon','amd'],
      'Intel': ['intel'],
      '利民': ['thermalright','利民'],
      '猫头鹰': ['noctua','猫头鹰'],
      '雅浚': ['idcooling','雅浚'],
      '瓦尔基里': ['valkyrie','瓦尔基里'],
      '九州风神': ['deepcool','九州风神'],
      '海盗船': ['corsair','海盗船'],
      'be quiet!': ['be quiet','bequiet'],
      '分形工艺': ['fractal design','fractal','分形'],
      '联力': ['lian li','lianli','联力'],
      '芝奇': ['gskill','g.skill','芝奇'],
      '金士顿': ['kingston','金士顿'],
      '英睿达': ['crucial','英睿达'],
      '金百达': ['kingbank','金百达'],
      '威刚': ['adata','威刚'],
      '光威': ['gloway','光威'],
      '海力士': ['sk hynix','hynix','海力士'],
      '宇瞻': ['apacer','宇瞻'],
      '三星': ['samsung','三星'],
      '西数': ['western digital','wd','西数'],
      '希捷': ['seagate','希捷'],
      '致态': ['ymtc','致态'],
      '铠侠': ['kioxia','铠侠'],
      '朗科': ['netac','朗科'],
      '海韵': ['seasonic','海韵'],
      '振华': ['superflower','振华'],
      '全汉': ['fsp','全汉'],
      '航嘉': ['huntkey','航嘉'],
      '长城': ['greatwall','长城'],
      '鑫谷': ['segotep','鑫谷'],
      '安钛克': ['antec','安钛克']
    };

    // 通用版本后缀关键词（剥离后剩下的就是核心型号）
    // 注意：ti/xt/xtx/super/se 是 NVIDIA/AMD 核心型号的组成词，不可剥离
    //       否则 RTX 5070 Ti 会变成 "rtx 5070" 与 RTX 5070 撞核心
    const VERSION_KEYWORDS = [
      // 真版本后缀
      'oc','black edition','white edition','black','white','黑','白','黑色','白色',
      'rgb','argb','v2','v3','ii','s','max','se','ek','pz','btf','csm','hd3p','wified5','wifi','d4','d5',
      // 主板/显卡系列名（不是核心型号）
      'rog strix','rog maximus','rog crosshair','tuf gaming','asus prime','proart creator','proart','rog','asus',
      'meg','mpg','mag','mpower','prestige','project zero','gaming plus','msi',
      'aero','aorus','gaming','eagle','ud','gigabyte',
      'cvn','igame','battle-ax','battle','colorful',
      'phantom','mirage','presto','fury','pulse','nitro+','speedster','qick','gaming x','gaming oc',
      'vulcan','flow','loong','meow','frozen','unify-x','unify','ace','apex','hero','carbon','torpedo','blade',
      'extreme','evo','plus','pro','prime','mortar','tomahawk','rigorous','vulcan oc','xlr','creator','pro art'
    ];

    // 通用容量/规格关键词（剥离后剩下的就是核心型号）
    const CAPACITY_KEYWORDS = ['16gbx2','32gbx2','64gbx2','16gx2','32gx2','64gx2','8gx2','4gx2','128gb','96gb','64gb','32gb','16gb','8gb','4gb','2gb','1gb','24gb','12gb','20gb','16g','32g','64g','128g','8g','12g','24g','4g','2g','1tb','2tb','4tb','8tb','512gb','256gb','128gb','500gb','250gb','1600w','1200w','1000w','850w','750w','650w','550w','450w','600w','700w','800w','900w','420mm','360mm','280mm','240mm','120mm','140mm','200mm','cl14','cl15','cl16','cl17','cl18','cl19','cl20','cl22','cl30','cl32','cl34','cl36','cl38','3600','6400','6000','3200','3000','2666','ddr4','ddr5','ddr3','atx3.0','atx 3.0','80plus','金牌','白金','钛金','铜牌','全模组','半模组','非模组','双塔','单塔','itx','matx','atx','eatx','sfx','sfx-l','tfx'];

    // 归一化：O16G → "16G OC"、i5-12400F → "i5 12400 f"、去标点合并空格
    function normalizeModel(s){
      if (!s) return '';
      let n = String(s).toLowerCase();
      // O前缀显存：O8G/O12G/O16G/O24G → "8G OC"（华硕/AMD 官方命名变形）
      n = n.replace(/\bo(\d{1,2}g)\b/g, '$1 oc');
      // 去标点
      n = n.replace(/[（）\(\)\[\]【】,，。.、:：;；!！?？]/g, ' ');
      // 分隔符统一为空格
      n = n.replace(/[-_/\\]+/g, ' ');
      // 合并空格
      return n.replace(/\s+/g, ' ').trim();
    }

    // 从型号名剥离品牌、版本、容量，剩下的是核心型号识别码
    // 返回 { core, brand, version[], capacity[] }
    function extractCore(name, brandHint){
      let work = normalizeModel(name);
      let brand = '';
      // 剥离品牌（长别名优先，避免 ROG Strix 被 ROG 先吃掉）
      if (brandHint){
        const aliases = BRAND_ALIASES[brandHint] || [normalizeModel(brandHint)];
        const sorted = [...aliases].sort((a,b)=>b.length-a.length);
        for (const a of sorted){
          if (!a) continue;
          const re = new RegExp('\\b' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
          if (re.test(work)){
            brand = a;
            work = work.replace(re, ' ').replace(/\s+/g, ' ').trim();
          }
        }
        if (!brand) brand = normalizeModel(brandHint);  // 商家已知品牌但型号名里没出现 → 不剥离但记录
      }
      // 剥离中文系列词（如"猛禽""迫击炮""战斧"等，与位置无关，让商家无中文也能匹配库内有中文的）
      // 只剥离非 ASCII 字母数字字符（中文、日文等），保留英文核心型号
      work = work.replace(/[\u4e00-\u9fa5\u3040-\u309f\u30a0-\u30ff]+/g, ' ').replace(/\s+/g, ' ').trim();
      // 剥离版本（长优先）
      const extractedVer = [];
      const sortedVer = [...VERSION_KEYWORDS].sort((a,b)=>b.length-a.length);
      for (const v of sortedVer){
        const re = new RegExp('\\b' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
        if (re.test(work)){
          extractedVer.push(v);
          work = work.replace(re, ' ').replace(/\s+/g, ' ').trim();
        }
      }
      // 剥离容量
      const extractedCap = [];
      const sortedCap = [...CAPACITY_KEYWORDS].sort((a,b)=>b.length-a.length);
      for (const c of sortedCap){
        const re = new RegExp('\\b' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
        if (re.test(work)){
          extractedCap.push(c);
          work = work.replace(re, ' ').replace(/\s+/g, ' ').trim();
        }
      }
      return { core: work.replace(/\s+/g,' ').trim(), brand, version: extractedVer.sort(), capacity: extractedCap.sort() };
    }

    // 字符多重集共现数：不要求严格顺序，两侧"每个字只要都出现过"就算对上
    // 例：商家"5060ti万图师" vs 库"VENTUS 万图师 3X OC RTX 5060 Ti 16G"，
    // "万图师""5060ti" 全部字符都能对上（顺序不同也计分），
    // 修复原 LCS 因系列名与核心码顺序颠倒而只匹配一半、反被短名型号超分的问题
    function multisetCommon(a, b){
      const cnt = {};
      for (const ch of a) cnt[ch] = (cnt[ch] || 0) + 1;
      let common = 0;
      for (const ch of b){
        if (cnt[ch] > 0){ common++; cnt[ch]--; }
      }
      return common;
    }

    // 字面对位相似度：0~100，基于多重集共现字符占两串总长度的比例（Dice 式归一化）
    // a/b 须为已去空格的小写归一化串
    function seqCharSimilarity(a, b){
      if (a === b) return 100;
      const denom = a.length + b.length;
      if (!denom) return 0;
      const common = multisetCommon(a, b);
      return Math.round(common * 200 / denom);
    }

    // 词级相似度：把两侧按空格拆词，商家每个词在库型号词表里出现（相等或互相包含）算命中
    // 作用：解决"字符重合但词语不同"的误配——如商家"5080 amp" vs 库"AMP Extreme Infinity RTX 5080"
    // 与"XGAMING RTX 5080"：字符级 AMP 全名太长被拉低分、XGAMING 名字短反占优；
    // 词级下 "amp" 完整命中 AMP 型号而完全不命中 XGAMING，正确拉开差距。
    // a/b 为保留空格的归一化串（normalizeModel 输出）
    function tokenSimilarity(a, b){
      const ta = a.split(' ').filter(Boolean);
      const tb = b.split(' ').filter(Boolean);
      if (!ta.length || !tb.length) return 0;
      let hit = 0;
      const used = new Set();
      for (const t of ta){
        for (let i = 0; i < tb.length; i++){
          if (used.has(i)) continue;
          const u = tb[i];
          if (u && (u === t || (t.length >= 2 && u.includes(t)) || (u.length >= 2 && t.includes(u)))){
            hit++; used.add(i); break;
          }
        }
      }
      return Math.round(hit * 200 / (ta.length + tb.length));
    }

    // 型号串+品牌微调后的相似度：字面对位为主体，库名含商家品牌词加分、含其他品牌词减分
    // p 为库型号对象（用 p.name 逐一与商家型号对位），mFull 为商家型号保留空格的归一化串
    function simScoreOf(p, mFull, brandHint){
      const pFull = normalizeModel(p.name || '');
      if (!pFull) return 0;
      const mNorm = mFull.replace(/\s+/g,'');
      const pNorm = pFull.replace(/\s+/g,'');
      // 主体：字符级逐字对位 与 词级命中 取较高者（两者互补：
      //   字符级兜住"无空格连写/乱序"型号；词级正确识别系列词差异，避免短名型号反超）
      const sChar = seqCharSimilarity(mNorm, pNorm);
      const sTok  = tokenSimilarity(mFull, pFull);
      let s = Math.max(sChar, sTok);
      if (s <= 0) return 0;
      // 品牌微调：库名含商家品牌词 → +8；库名出现其他明确品牌 → -18。
      // 无品牌词不调整（避免误杀不带品牌的基础库型号）
      if (brandHint){
        const pNameN  = normalizeModel(p.name);
        const mBrandN = normalizeModel(brandHint);
        const aliases = BRAND_ALIASES[brandHint] || [];
        const brandHit = (mBrandN && pNameN.includes(mBrandN)) || aliases.some(a => a && pNameN.includes(a));
        if (brandHit) s += 8;
        else if (otherBrandInModel(p.name, brandHint)) s -= 18;
      }
      if (s > 100) s = 100;
      return s;
    }

    // 强匹配优先打分：核心等 + 品牌等 + 版本等 → 强(85+)
    // 核心等 + 品牌差异 → 中(45-84)；核心部分重叠 → 弱(1-44)；核心完全不一致 → 0
    //
    // 性能优化：预建 CoreIndex 哈希索引（core → [parts...]）
    // 导入 100 行 × 全库扫 → 改为按 core 查哈希表，O(n) → O(1)
    const CoreIndex = {
      _built: false,
      _byCat: {},  // { catKey: Map<core, [parts...]> }
      _allCores: new Map(),  // 全库 core → [parts...]（跨分类，用于 substr 匹配）

      build(){
        if (this._built) return;
        const refs = { cpu:{data:parts}, gpu:{data:gpuParts}, mb:{data:mbParts},
          ram:{data:ramParts}, ssd:{data:ssdParts}, psu:{data:psuParts},
          cooler:{data:coolerParts}, fan:{data:fanParts}, case:{data:caseParts}, acc:{data:accParts} };
        for (const [ck, ref] of Object.entries(refs)){
          const m = new Map();
          if (ref && ref.data.value){
            for (const p of ref.data.value){
              const pParts = extractCore(p.name, p.brand);
              const pCore = pParts.core.replace(/\s+/g,'');
              if (!pCore) continue;
              if (!m.has(pCore)) m.set(pCore, []);
              m.get(pCore).push({ p, pParts });
              // 全库索引
              if (!this._allCores.has(pCore)) this._allCores.set(pCore, []);
              this._allCores.get(pCore).push({ p, pParts, catKey: ck });
            }
          }
          this._byCat[ck] = m;
        }
        this._built = true;
      },

      // 按分类取该 core 的所有条目
      getByCat(catKey, core){
        const m = this._byCat[catKey];
        return m ? (m.get(core) || []) : [];
      },
      // 全库取该 core 的所有条目
      getAll(core){
        return this._allCores.get(core) || [];
      },
      // 全库 substr 扫描（只在 coreEq 失败后兜底）
      scanSubstr(core, limit=20){
        const out = [];
        for (const [pCore, items] of this._allCores){
          if (pCore !== core && (pCore.includes(core) || core.includes(pCore))){
            for (const it of items) out.push(it);
            if (out.length >= limit) break;
          }
        }
        return out;
      }
    };

    // 得分等级映射：≥95 强 / ≥65 中 / 其余 弱（与填入门槛一致）
    function scoreLevel(s){
      return s >= 95 ? 'strong' : (s >= 65 ? 'medium' : 'weak');
    }

    // ========== 匹配打分（v2：逐字对位 + 顺序） ==========
    // 用户方案：不再"剥壳提取核心码"后做硬门槛（含/等），而是把商家型号完整串
    // 与基础库型号完整串做"每一个字按顺序对位"——LCS 相似度为主体，
    // 再叠加轻量品牌微调。这样 4070S/Gaming/16G 等差异全部自然体现在字面上，
    // 不会出现"库名没写品牌就被砍分"或"只沾 30 分字符就硬凑"的误配。
    function scoreBaseCandidates(catKey, merchantModel, brandHint, limit=10){
      CoreIndex.build();  // 保留索引用于候选粗筛（core 锁定范围，加快搜索）
      const mFull = normalizeModel(merchantModel || '');      // 保留空格，供词级匹配
      const mNorm = mFull.replace(/\s+/g,'');                  // 去空格，供字符级匹配
      if (!mNorm) return [];

      const mParts = extractCore(merchantModel, brandHint);
      const mCore = mParts.core.replace(/\s+/g,'');

      const results = [];
      const seen = new Set();  // baseId 去重

      // 统一入口：对每个基础库型号计算"字面对位分"，>0 才入池
      const consider = (p, ck) => {
        if (!p || p.id == null || seen.has(p.id)) return;
        const s = simScoreOf(p, mFull, brandHint);
        if (s > 0){
          seen.add(p.id);
          results.push({ baseId:p.id, baseModel:p.name, score:s, level:scoreLevel(s), catKey:ck, partRaw:p });
        }
      };

      // 第 1 步：core 粗筛（精确 + substr）——只为快速圈出相关型号，不做硬门槛
      if (mCore){
        if (catKey){
          for (const { p } of CoreIndex.getByCat(catKey, mCore)) consider(p, catKey);
        } else {
          for (const { p, catKey:ck } of CoreIndex.getAll(mCore)) consider(p, ck);
        }
        const sub = CoreIndex.scanSubstr(mCore, limit * 8);
        for (const { p, catKey:ck } of sub){
          if (catKey && ck !== catKey) continue;
          consider(p, ck);
        }
      }

      // 第 2 步：全量兜底。
      // 已选分类 → 总是全分类逐字打分（保证把"core 不沾边但字面最像"的型号也纳入，
      //   比如 万图师/VENTUS 这类系列名，不会被 core 粗筛漏掉导致选错品牌）；
      // 未选分类（自动识别场景）→ 粗筛不足才全库扫，保护性能。
      if (catKey){
        const refs = { cpu:{data:parts}, gpu:{data:gpuParts}, mb:{data:mbParts},
          ram:{data:ramParts}, ssd:{data:ssdParts}, psu:{data:psuParts},
          cooler:{data:coolerParts}, fan:{data:fanParts}, case:{data:caseParts}, acc:{data:accParts} };
        const ref = refs[catKey];
        if (ref && ref.data && ref.data.value){
          for (const p of ref.data.value) consider(p, catKey);
        }
      } else if (results.length < limit){
        const refs = { cpu:{data:parts}, gpu:{data:gpuParts}, mb:{data:mbParts},
          ram:{data:ramParts}, ssd:{data:ssdParts}, psu:{data:psuParts},
          cooler:{data:coolerParts}, fan:{data:fanParts}, case:{data:caseParts}, acc:{data:accParts} };
        for (const ck of Object.keys(refs)){
          const ref = refs[ck];
          if (!ref || !ref.data || !ref.data.value) continue;
          for (const p of ref.data.value) consider(p, ck);
        }
      }

      results.sort((a,b)=>b.score-a.score);
      return results.slice(0,limit);
    }

    // 轻量全库关键词搜索（用户在下拉输入时实时调用，使用归一化保证 O16G/16G OC 可互搜）
    // 不依赖 catKey——即使 row.catKey 错也能在所有分类里搜到型号
    function searchBaseByKeyword(catKey, query){
      if (!query) return [];
      const refs = { cpu:{data:parts}, gpu:{data:gpuParts}, mb:{data:mbParts},
        ram:{data:ramParts}, ssd:{data:ssdParts}, psu:{data:psuParts},
        cooler:{data:coolerParts}, fan:{data:fanParts}, case:{data:caseParts}, acc:{data:accParts} };
      const q = normalizeModel(query).replace(/\s+/g,'');
      if (!q) return [];
      const results = [];
      // 始终全库搜，不限定分类
      for (const ck of Object.keys(refs)){
        const ref = refs[ck];
        if (!ref || !ref.data.value || !ref.data.value.length) continue;
        for (const p of ref.data.value){
          const pNorm = normalizeModel(p.name).replace(/\s+/g,'');
          if (pNorm.includes(q)){
            results.push({ baseId:p.id, baseModel:p.name, score:0, catKey:ck });
            if (results.length >= 100) return results;  // 够了直接返回
          }
        }
      }
      return results;
    }

    // 下拉远程搜索：用 filterable + @filter-change 事件动态切换选项源
    // verifyRowCache: { [rowId]: { keyword, hits } }
    const verifyRowCache = ref({});
    // 用户在下拉搜索框输入时触发（@filter-change 事件）
    function onVerifyRowFilterChange(row, keyword){
      if (!row?.rowId) return;
      const kw = String(keyword || '').trim();
      if (!kw){
        // 清空搜索 → 回到默认 top10 候选
        verifyRowCache.value[row.rowId] = { keyword:'', hits:[] };
        return;
      }
      // 有关键词 → 搜全库（轻量 includes，不打分）
      const hits = searchBaseByKeyword(row.catKey, kw);
      verifyRowCache.value[row.rowId] = { keyword:kw, hits };
    }
    // 对完全无核心关联的型号给一个"品牌参考弱分"：商家品牌词出现在型号名里 → 弱分；否则 0
    // 目的：让下拉里每个型号都有明确的分数可看，不再出现白板无分的项
    function looseBrandScore(brandHint, pName){
      if (!brandHint || !pName) return 0;
      const mBrandN = normalizeModel(String(brandHint));
      const pNameN  = normalizeModel(String(pName));
      if (mBrandN && pNameN.includes(mBrandN)) return 18;
      const aliases = BRAND_ALIASES[brandHint] || [];
      if (aliases.some(a => a && pNameN.includes(normalizeModel(a)))) return 18;
      return 0;
    }

    // 判断库型号名里是否出现了"与商家品牌不同"的其他品牌词
    // 用途：品牌冲突只在库名里明确出现另一个品牌时才成立；
    //       库名带品牌词（如"华硕 TUF RTX4070"）→ 一致或冲突可判；
    //       库名不带品牌（如"RTX4070 8G"）→ 不判冲突，避免 100 分被误压成 45 分
    function otherBrandInModel(pName, brandHint){
      const pNameN = normalizeModel(pName);
      if (!pNameN || !brandHint) return false;
      // 商家品牌的自身词表（品牌名 + 全部别名），用于反向查找其所属的别名条目
      const own = new Set();
      [String(brandHint), ...(BRAND_ALIASES[brandHint] || [])].forEach(w => {
        const wn = normalizeModel(w);
        if (wn) own.add(wn);
      });
      // 反查与商家品牌同义的所有品牌 key（如商家写 ASUS，其别名 'asus' 挂在 '华硕' 条目下）
      const ownBrandKeys = [String(brandHint)];
      for (const [bk, aliases] of Object.entries(BRAND_ALIASES)){
        if (normalizeModel(bk) === normalizeModel(String(brandHint))) { ownBrandKeys.push(bk); continue; }
        if (aliases.some(a => own.has(normalizeModel(a)))) ownBrandKeys.push(bk);
      }
      // 遍历其他品牌条目，只要库名里出现任一其他品牌词 → 真·品牌冲突
      for (const [bk, aliases] of Object.entries(BRAND_ALIASES)){
        if (ownBrandKeys.includes(bk)) continue;
        for (const w of [bk, ...aliases]){
          const wn = normalizeModel(w);
          if (!wn || wn.length < 2) continue;  // 过短词易误伤（如 'wd' 单字母组合），跳过
          if (pNameN.includes(wn)) return true;
        }
      }
      return false;
    }

    // 全量打分结果缓存（obj）：key=分类|条数|品牌|商家型号归一化。
    // 只有这些变化才重算，避免打开批次卡片时每行重复全量打分导致卡顿。
    const verifyFullCache = {};
    // 分类 key → 对应配件数据源（下拉全量显示的来源）
    const PARTS_REF = { cpu:parts, gpu:gpuParts, mb:mbParts, ram:ramParts, ssd:ssdParts,
      psu:psuParts, cooler:coolerParts, fan:fanParts, case:caseParts, acc:accParts };

    // 下拉动态选项（模板里 v-for 用这个）
    function verifyRowOptions(row){
      if (!row) return [];
      const cache = verifyRowCache.value[row.rowId];
      // 用户在搜索框输入了关键词 → 始终显示搜索结果（即使为空也不回退到默认候选）
      // 空结果显示让用户知道"库内无匹配"，比回退到错误的 top10 候选更清晰
      if (cache && cache.keyword){
        return (cache.hits || []).map(h => ({ value:h.baseId, label:h.baseModel, baseId:h.baseId, baseModel:h.baseModel, score:0, catKey:h.catKey, _keyword:cache.keyword }));
      }
      // 默认：显示当前分类全部型号，且全部分数统一打分（高分真匹配在前）
      const catData = row.catKey && PARTS_REF[row.catKey];
      if (!catData || !catData.value || !catData.value.length) return row.candidates || [];

      // 缓存 key：只有分类/数据量/品牌/商家型号变化时才重算
      const ck = row.catKey + '|' + catData.value.length + '|' + (row.brand||'') + '|' + String(normalizeModel(row.merchantModel||''));
      if (verifyFullCache[ck]) return verifyFullCache[ck];

      // 对当前分类整库打分（limit 放大到全部分类条数）→ 拿到带真实分数的所有关联项
      const scored = scoreBaseCandidates(row.catKey, row.merchantModel, row.brand, catData.value.length) || [];
      const scoreMap = {}, hasScore = {};
      for (const c of scored){ if (c.baseId != null) scoreMap[c.baseId] = c.score; hasScore[c.baseId] = true; }

      const all = catData.value.map(p => {
        const s = hasScore[p.id] ? (scoreMap[p.id] || 0) : looseBrandScore(row.brand, p.name);
        return { value:p.id, label:p.name, baseId:p.id, baseModel:p.name, score:s, catKey:row.catKey };
      });
      // 分数高（真匹配）在前，同级按名称排序，保证稳定性
      all.sort((a,b)=> (b.score - a.score) || (a.label < b.label ? -1 : 1));
      verifyFullCache[ck] = all;
      return all;
    }

    // 顶层自动匹配：根据merchantModel+brand → 在所有分类里打分 + 取top10候选 + bestScore
    // 不再赌 detectCatFromName 猜单一分类——猜错就完蛋，全库搜才稳
    function autoMatchMerchantRow(merchantModel, brandHint){
      const out = { catKey:null, bestScore:0, candidates:[] };
      const allCandidates = [];
      // 始终在所有分类里搜（10 个分类 × top10 候选）
      for (const ck of Object.keys(CAT_KEYWORD_MAP)){
        const cs = scoreBaseCandidates(ck, merchantModel, brandHint, 10);
        for (const c of cs) allCandidates.push(c);
      }
      allCandidates.sort((a,b)=>b.score-a.score);
      out.candidates = allCandidates.slice(0,10);  // 全局 top10
      if (out.candidates.length){
        out.bestScore = out.candidates[0].score;
        out.catKey    = out.candidates[0].catKey;  // 用最高分候选的 catKey 作为自动分类
      } else {
        // 全库无匹配 → 回退到 detectCatFromName 兜底
        out.catKey = detectCatFromName(merchantModel, brandHint);
      }
      return out;
    }

    // —— 持久化
    // 候选池 candidates 是临时建议（实时从型号名算出来的），不持久化到 localStorage，否则撑爆配额
    function savePending(){
      try{
        // 写入前强制刷新所有批次的统计缓存（既加速渲染又持久化到 localStorage）
        for (const b of quoteBatches.value) refreshBatchStats(b);
        // 用 replacer 剔除 candidates（否则几百行 × 上千候选 → 爆 localStorage 配额）
        const json = JSON.stringify(quoteBatches.value, (k,v) => k==='candidates' ? [] : v);
        localStorage.setItem(PENDING_KEY, json);
      }catch(e){ console.error('pending save fail',e); }
    }
    // 给单行补 _original 兜底备份（首次加载/迁移旧批次时用）—— 没有的话用当前值当下初始备份
    function ensureRowOriginal(r){
      if (!r._original){
        r._original = {
          merchantModel: r.merchantModel,
          brand: r.brand,
          price: r.price,
          remark: r.remark
        };
      }
      return r;
    }
    function loadPending(){
      try{
        const raw = localStorage.getItem(PENDING_KEY);
        const list = raw ? JSON.parse(raw) : [];
        // 迁移：每行补 _original（没有则用当前值当下初始备份）
        for (const b of list) if (b.rows) for (const r of b.rows) ensureRowOriginal(r);
        // 重算候选池（savePending 已不再持久化 candidates，此处统一从 catKey+型号名实时推算）
        for (const b of list) if (b.rows) for (const r of b.rows) {
          r.candidates = r.catKey
            ? scoreBaseCandidates(r.catKey, r.merchantModel, r.brand, 10)
            : [];
          // 重算 error（丢弃持久化的过期错误信息，避免误导入库判断）
          r.error = (r.price == null || Number(r.price) <= 0) ? '价格为空/为0，请补充'
                  : !r.catKey ? '无法自动识别分类，请在左侧选择分类'
                  : (!r.candidates.length && !r.baseId) ? '当前分类下未找到相似型号，可换分类或在基础库中先行录入'
                  : null;
        }
        quoteBatches.value = list;
      }catch(e){ console.error(e); quoteBatches.value = []; }
    }
    function saveQuotes(){ try{ localStorage.setItem(QUOTES_KEY, JSON.stringify(merchantQuotes.value)); }catch(e){ console.error('quotes save fail',e); } }
    function loadQuotes(){
      try{
        const raw = localStorage.getItem(QUOTES_KEY);
        merchantQuotes.value = raw ? JSON.parse(raw) : [];
      }catch(e){ console.error(e); merchantQuotes.value = []; }
    }
    const genRowId = () => 'r_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    const genBatchId = () => 'b_'+Date.now().toString(36);
    const genQuoteId = () => 'q_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

    // —— 响应式状态
    const quoteBatches = ref([]);       // pending批次数组
    const merchantQuotes = ref([]);     // 第二层商家报价记录
    const verifyActiveBatchId = ref(null);

    // DIY 工作台：清除已删除基础型号的匹配残留（把名称里" (基础型号)"后缀去掉，跟随"删掉匹配"）
    const sanitizeDiyLostMatches = () => {
      let changed = false;
      diySlots.forEach(s => {
        const e = diyBuild[s.key];
        if (!e || !e.id) return;
        const quote = merchantQuotes.value.find(q => q.id === e.id);
        if (quote && quote.baseId != null && !baseLibPartExists(quote.catKey, quote.baseId)) {
          const nm = String(e.name || '');
          const pi = Math.max(nm.lastIndexOf(' \u0028'), nm.lastIndexOf('（'));
          const deflated = pi > 0 ? nm.slice(0, pi).trim() : nm;
          if (deflated !== nm) {
            e.name = deflated;
            if (diySearch[s.key] != null) diySearch[s.key] = deflated;
            changed = true;
          }
        }
      });
      if (changed) saveDiyBuild();
    };
    // 切换到 DIY 页时自愈一次（基础库删除发生时可能停留在其他页面）
    watch(activePage, v => { if (v === 'diy') sanitizeDiyLostMatches(); });
    const verifyCatFilter = ref('all');
    const verifyStatusFilter = ref('all');  // all/pending/auto/manual/skipped/confirmed
    const verifyKeyword = ref('');
    const verifyRenamingId = ref(null);     // 批次重命名：正在编辑的 batchId
    const verifyRenameVal = ref('');         // 批次重命名：输入框中的临时值
    // 批次统计 —— 惰性缓存：优先读 b._stats（写入时已缓存），miss 才重算
    function refreshBatchStats(b){
      const rows = b.rows;
      const s = { total:rows.length, pending:0, auto:0, manual:0, skipped:0, confirmed:0, error:0, ready:0 };
      for (const r of rows){
        if (r.error) s.error++;
        const st = r.matchStatus || 'pending';
        s[st] = (s[st]||0) + 1;
      }
      s.ready = s.auto + s.manual;
      b._stats = s;
      return s;
    }
    function batchStats(b){
      return b._stats && b._stats.total === b.rows.length ? b._stats : refreshBatchStats(b);
    }
    const verifyCurrentPage = ref(1); // 批次表格分页
    // 筛选条件变化时回到第一页
    watch([verifyCatFilter, verifyStatusFilter, verifyKeyword], () => { verifyCurrentPage.value = 1; });
    function verifyActiveBatch(){ return quoteBatches.value.find(b=>b.batchId===verifyActiveBatchId.value) || null; }
    const verifyVisibleRows = computed(()=>{
      const b = verifyActiveBatch(); if(!b) return [];
      return b.rows.filter(r=>{
        if (r.matchStatus==='confirmed') return false; // 已入库的行不在批次表格显示
        if (verifyCatFilter.value!=='all' && r.catKey!==verifyCatFilter.value) return false;
        if (verifyStatusFilter.value!=='all' && (r.matchStatus||'pending')!==verifyStatusFilter.value) return false;
        if (verifyKeyword.value){
          const kw = String(verifyKeyword.value).toLowerCase();
          const hay = (r.merchantModel+' '+r.brand+' '+(r.baseModel||'')+' '+(r.remark||'')).toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
    });
    const verifyPagedRows = computed(()=>{
      const start = (verifyCurrentPage.value - 1) * 30;
      return verifyVisibleRows.value.slice(start, start + 30);
    });
    function catLabelOf(k){ return (categories.find(c=>c.key===k)||{label:k}).label; }
    function getSelectedScore(row){
      if(!row.baseId || !row.candidates) return null;
      const cand = row.candidates.find(c=>c.baseId===row.baseId);
      return cand ? cand.score : null;
    }
    function statusChipOf(row){
      const st = row.matchStatus || 'pending';
      const map = { pending:['待校对','warning'], auto:['自动','success'], manual:['人工','success'], skipped:['跳过','info'], confirmed:['已入库',''] };
      return map[st] || [st,'warning'];
    }

    // —— 文件上传 & 解析
    const verifyFileInput = ref(null);
    const verifyImportDlg = ref(null);  // el-dialog v-model: {visible, fileName, mode, rowCount}
    const verifyDropActive = ref(false);
    // 导入前说明弹窗：每次点击选择文件都先提示「可识别的表格格式」，确认后方可继续选文件
    const verifyGuideVisible = ref(false);
    function triggerVerifyUpload(){
      if(verifyImportProgress.value) return;
      verifyGuideVisible.value = true; // 先弹说明，等用户点「确定，我已知晓」再打开文件选择框
    }
    function confirmVerifyGuide(){
      verifyGuideVisible.value = false; // 立即关闭说明弹窗
      // 稍作延迟再唤起系统文件选择框：避免与弹窗关闭动画互相干扰（弹窗隐藏后再弹出选择框）
      setTimeout(() => { verifyFileInput.value?.click(); }, 60);
    }
    // 下载参考模板：与上传参考表一致的三列结构（硬件分类 | 型号 | 价格）
    function downloadVerifyTemplate(){
      if(!window.XLSX){ ElementPlus.ElMessage.warning('缺少表格解析库，无法生成模板'); return; }
      const aoa = [
        ['硬件', '型号', '价格'],
        ['CPU', 'Intel i5-14600KF 散片', 1899],
        ['显卡', '华硕 DUAL RTX5050 O8G', 2999],
        ['内存', '金士顿 骇客神条 16GB DDR5-6000', 399]
      ];
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = [{wch:12},{wch:42},{wch:12}];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '报价表');
      XLSX.writeFile(wb, '商家报价表参考模板.xlsx');
    }
    function onVerifyFileChange(e){
      const f = e.target.files[0];
      if (f) importVerifyFile(f);
      e.target.value = '';
    }
    function onVerifyDrop(ev){
      const files = ev.dataTransfer?.files;
      if (!files || !files.length) return;
      const f = files[0];
      const ok = /\.(xlsx|xls|csv)$/i.test(f.name);
      if (!ok){ ElementPlus.ElMessage.warning('仅支持 .xlsx / .xls / .csv 文件'); return; }
      importVerifyFile(f);
    }
    function onVerifyDropEvent(ev){
      verifyDropActive.value = false;
      onVerifyDrop(ev);
    }
    // 导入进度状态（异步分批处理时显示）
    const verifyImportProgress = ref(null);  // null | { done, total, fileName }

    function importVerifyFile(f){
      const reader = new FileReader();
      reader.onload = ev => {
        try{
          const wb = XLSX.read(new Uint8Array(ev.target.result), {type:'array'});
          const ws = wb.Sheets[wb.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(ws, {header:1, defval:''});
          if (!json.length){ ElementPlus.ElMessage.warning('文件无数据'); return; }
          const colMap = resolveColumnHeaders(json[0]);
          if (colMap.merchantModel === null){
            ElementPlus.ElMessageBox.alert('未找到「型号名称/型号」列，无法导入。\n表格需包含型号名称列（价格、分类列可缺省）。', '无法导入', { type:'error', lockScroll:false });
            return;
          }
          // 预解析所有有效行（不做匹配，先收集）
          const pendingRows = [];
          for (let i=1;i<json.length;i++){
            const rawArr = json[i];
            if (!rawArr || rawArr.every(v=>v==null||String(v).trim()==='')) continue;
            const catVal    = colMap.cat!==null? String(rawArr[colMap.cat]||'').trim():'';
            const modelVal  = colMap.merchantModel!==null? String(rawArr[colMap.merchantModel]||'').trim():'';
            const brandVal  = colMap.brand!==null? String(rawArr[colMap.brand]||'').trim():'';
            const priceRaw  = colMap.price!==null? rawArr[colMap.price]:'';
            let priceNum = 0;
            if (priceRaw !== '' && priceRaw != null){
              const n = parseFloat(String(priceRaw).replace(/[¥￥,，\s]/g,''));
              if (!isNaN(n)) priceNum = n;
            }
            const remarkVal = colMap.remark!==null? String(rawArr[colMap.remark]||'').trim():'';
            const rawObj = {};
            json[0].forEach((h, idx)=>{ const key = String(h).trim()||'列'+idx; rawObj[key] = String(rawArr[idx]??''); });
            // 分类标准化
            let catKey = null;
            if (catVal){
              catKey = CAT_LABEL_TO_KEY[catVal] || null;
              if (!catKey){
                const hit = Object.entries(CAT_LABEL_TO_KEY)
                  .find(([lb])=> lb.includes(catVal) || catVal.includes(lb));
                catKey = hit ? hit[1] : null;
              }
              if (catKey && !CAT_KEYWORD_MAP[catKey]) catKey = null;
            }
            // 型号名称留空的行照常收集（导入后进入批次「跳过」模式）
            pendingRows.push({ idx:i+1, catVal, modelVal, brandVal, priceNum, remarkVal, rawObj, catKey, noModel: !modelVal });
          }
          if (!pendingRows.length){
            ElementPlus.ElMessage.warning('文件无有效数据行'); return;
          }
          if (pendingRows.every(r => r.noModel)){
            ElementPlus.ElMessageBox.alert('表格中没有找到任何型号名称，无法导入。\n只有型号名称为空的部分行时会自动进入批次「跳过」模式。', '无法导入', { type:'error', lockScroll:false });
            return;
          }
          // 异步分批处理匹配（每批 20 行，让 UI 不冻结）
          verifyImportProgress.value = { done:0, total:pendingRows.length, fileName:f.name };
          const rows = [];
          const BATCH = 20;
          let cursor = 0;
          const processBatch = () => {
            const end = Math.min(cursor + BATCH, pendingRows.length);
            for (; cursor < end; cursor++){
              const r = pendingRows[cursor];
              // 型号名称为空的行：不参与匹配，直接进入批次「跳过」模式
              if(r.noModel){
                rows.push({
                  rowId: genRowId(), rowNum: r.idx, raw: r.rawObj,
                  merchantModel: '', brand: r.brandVal, price: r.priceNum,
                  remark: r.remarkVal, catKey: r.catKey || null,
                  matchStatus: 'skipped', baseId: null, baseModel: null,
                  matchScore: 0, candidates: [], error: null, edited: false,
                  _original: { merchantModel:'', brand: r.brandVal, price: r.priceNum, remark: r.remarkVal }
                });
                continue;
              }
              const auto = autoMatchMerchantRow(r.modelVal, r.brandVal);
              const finalCat = r.catKey && Object.keys(CAT_KEYWORD_MAP).includes(r.catKey) ? r.catKey : auto.catKey;
              let candidates = r.catKey ? scoreBaseCandidates(finalCat, r.modelVal, r.brandVal, 10) : auto.candidates;
              let best = candidates[0];
              const bestScore = best ? best.score : auto.bestScore;
              // 有候选即自动填入最高相似度；状态按分数标：≥95 自动 / 其余待校对
              rows.push({
                rowId: genRowId(), rowNum: r.idx, raw: r.rawObj,
                merchantModel: r.modelVal, brand: r.brandVal, price: r.priceNum,
                remark: r.remarkVal, catKey: finalCat || null,
                matchStatus: bestScore >= MATCH_THRESHOLD_AUTO ? 'auto' : 'pending',
                baseId: best ? best.baseId : null,
                baseModel: best ? best.baseModel : null,
                matchScore: bestScore, candidates,
                error: null,                       // 价格为空/为0不视为错误，可正常导入
                edited: false,
                _original: {
                  merchantModel: r.modelVal,
                  brand: r.brandVal,
                  price: r.priceNum,
                  remark: r.remarkVal
                }
              });
            }
            verifyImportProgress.value = { done:cursor, total:pendingRows.length, fileName:f.name };
            if (cursor < pendingRows.length){
              setTimeout(processBatch, 0);  // 让出主线程
            } else {
              // 全部处理完 → 打开导入对话框
              verifyImportProgress.value = null;
              verifyImportDlg.value = reactive({
                visible: true, fileName: f.name,
                mode: 'add', parsedRows: rows, rowCount: rows.length,
                targetBatchId: ''
              });
            }
          };
          setTimeout(processBatch, 0);
        }catch(err){ console.error(err); ElementPlus.ElMessage.error('文件解析失败，请检查格式'); verifyImportProgress.value = null; }
      };
      reader.readAsArrayBuffer(f);
    }

    // —— 导入模式：覆盖 / 更新 / 合并
    function confirmVerifyImport(){
      const dlg = verifyImportDlg.value; if (!dlg) return;
      const newRows = dlg.parsedRows;
      const fileName = dlg.fileName;
      const mode = dlg.mode;
      const targetId = dlg.targetBatchId || '';
      // 覆盖/更新/合并必须选目标批次
      if (mode !== 'add' && !targetId){
        ElementPlus.ElMessage.warning('请先选择目标批次');
        return;
      }
      // 找用户选的目标批次
      const existing = targetId ? quoteBatches.value.find(b => b.batchId === targetId) : null;

      // 新增：直接创建新批次，不影响已有批次
      if (mode === 'add' || !existing){
        batch = { batchId:genBatchId(), fileName, uploadedAt:Date.now(), importMode:mode, status:'open', rows:newRows };
        quoteBatches.value.unshift(batch);
      } else if (mode === 'overwrite'){
        // 覆盖：删除所选批次全部数据，用新数据替换
        const idx = quoteBatches.value.indexOf(existing);
        quoteBatches.value.splice(idx,1);
        batch = { batchId:genBatchId(), fileName, uploadedAt:Date.now(), importMode:mode, status:'open', rows:newRows };
        quoteBatches.value.unshift(batch);
      } else if (mode === 'update'){
        // 更新：共同型号保留匹配状态，旧批次独有的删除，新批次独有的加入
        const oldRows = existing.rows || [];
        const oldByName = new Map();
        for (const r of oldRows){
          ensureRowOriginal(r);
          const key = (r._original.merchantModel||'') + '::' + (r._original.brand||'') + '::' + (r._original.price||0);
          oldByName.set(key, r);
        }
        const keptRows = [];
        for (const nr of newRows){
          const key = (nr.merchantModel||'') + '::' + (nr.brand||'') + '::' + (nr.price||0);
          const old = oldByName.get(key);
          if (old && (old.matchStatus==='auto'||old.matchStatus==='manual'||old.matchStatus==='confirmed')){
            // 共同型号：保留匹配状态，更新价格/备注
            old.price = nr.price; old.remark = nr.remark;
            old.raw = nr.raw; old.edited = true;
            keptRows.push(old);
          } else {
            // 新批次独有的 → 加入
            keptRows.push(nr);
          }
        }
        existing.rows = keptRows;
        existing.uploadedAt = Date.now();
        existing.importMode = mode;
        existing.status = 'open';
        batch = existing;
      } else if (mode === 'merge'){
        // 合并：旧数据原封不动，新批次中独有的型号加入
        const oldRows = existing.rows || [];
        for (const r of oldRows) ensureRowOriginal(r);
        const merged = [...oldRows];
        const existKey = new Set();
        for (const r of merged){
          existKey.add((r._original.merchantModel||'')+'::'+(r._original.brand||'')+'::'+(r._original.price||0));
        }
        for (const nr of newRows){
          const key = (nr.merchantModel||'')+'::'+(nr.brand||'')+'::'+(nr.price||0);
          if (!existKey.has(key)){ merged.push(nr); existKey.add(key); }
        }
        existing.rows = merged;
        existing.uploadedAt = Date.now();
        existing.importMode = mode;
        existing.status = 'open';
        batch = existing;
      }
      savePending();
      verifyActiveBatchId.value = batch.batchId;
      verifyImportDlg.value.visible = false;
      ElementPlus.ElMessage.success(`导入成功，共 ${batch.rows.length} 条数据`);
    }

    // —— 校对列表交互
    // 绑定基础型号到当前行（共用出入口，手动选择与"替换/重叠"都走这里）
    function applyBaseBind(row, candidate){
      row.baseId = candidate.baseId;
      row.baseModel = candidate.baseModel;
      row.catKey = candidate.catKey;
      row.matchScore = candidate.score;
      row.matchStatus = 'manual';
      row.edited = true;
      savePending();
    }
    // 查询某个基础型号已被哪些批次行匹配（排除当前行自身/指定来源行）；可返回多个重叠占用者
    function findBaseOwners(baseId, excludeRow, skipRef){
      const owners = [];
      if (baseId == null) return owners;
      for (const b of quoteBatches.value){
        for (const r of (b.rows || [])){
          if (r === excludeRow) continue;
          // 排除特定来源行（编辑报价时：跳过该报价自己的源批次行，源行入库后 baseId 未清，不算外部占用）
          if (skipRef && b.batchId === skipRef.batchId && r.rowNum === skipRef.rowNum) continue;
          if (r.baseId === baseId){
            owners.push({ kind:'row', row:r, desc:`（${b.fileName || '未命名'}）批次中的「${r.merchantModel || ''}」` });
          }
        }
      }
      return owners;
    }
    // 解除某行对基础型号的占用（替换匹配时调用）：清状态并回到批次进入"跳过"模式
    function unbindBaseMatch(owner){
      const o = owner.row;
      o.baseId = null;
      o.baseModel = null;
      o.matchScore = 0;
      o.edited = true;
      o.matchStatus = 'skipped';
      savePending();
    }
    // 公共："基础型号已被匹配"三选一弹窗（批次下拉 / 编辑报价保存共用）
    function confirmBaseOccupied(currentName, owners, onReplace, onOverlap){
      const listHtml = owners.map((o,i)=>`${i+1}. ${o.desc}`).join('<br/>');
      ElementPlus.ElMessageBox.confirm(
        `<div style="line-height:1.9; font-size:15px;">
            <div style="background:#f5f7fa; border-radius:6px; padding:10px 14px; margin-bottom:10px; color:#f56c6c; font-size:14px;">${listHtml}</div>
            <div style="color:#303133;">
              可为当前型号「<b style="color:#409eff; font-weight:600;">${currentName || ''}</b>」选择操作：
              <div style="color:#909399; font-size:13px; margin-top:4px;">
                <div style="display:flex; gap:6px;">
                  <span style="flex-shrink:0;">· 替换匹配：</span>
                  <span style="flex:1;">匹配信息换为当前型号，其余商家型号返还原列表为跳过状态</span>
                </div>
                <div style="display:flex; gap:6px;">
                  <span style="flex-shrink:0;">· 重叠匹配：</span>
                  <span style="flex:1;">共同使用当前基础型号信息</span>
                </div>
              </div>
            </div>
          </div>`,
        '基础型号已被匹配',
        {
          confirmButtonText:'重叠匹配',
          cancelButtonText:'替换匹配',
          customClass:'owner-match-box',
          type:'warning',
          lockScroll:false,
          dangerouslyUseHTMLString:true,
          distinguishCancelAndClose:true,
          closeOnClickModal:false,
          callback: (action)=>{
            if (action === 'cancel'){
              // 替换匹配（左侧灰色按钮）：解除全部占用者，由当前型号接管
              onReplace && onReplace();
            } else if (action === 'confirm'){
              // 重叠匹配（右侧黄色按钮）：允许共用
              onOverlap && onOverlap();
            }
            // close/X → 取消，什么都不做
          }
        }
      ).catch(()=>{});
    }
    function selectVerifyCandidate(row, candidate){
      const owners = findBaseOwners(candidate.baseId, row);
      if (owners.length){
        confirmBaseOccupied(row.merchantModel, owners,
          ()=>{
            applyBaseBind(row, candidate);
            owners.forEach(o => unbindBaseMatch(o));
            ElementPlus.ElMessage.success(`已替换：匹配信息换为当前型号，原 ${owners.length} 条商家型号已跳过`);
          },
          ()=>{
            applyBaseBind(row, candidate);
            ElementPlus.ElMessage.info('已按「重叠匹配」共同使用该基础型号');
          }
        );
        return;
      }
      applyBaseBind(row, candidate);
    }
    function skipVerifyRow(row){
      if (row.matchStatus === 'skipped') {
        // 取消跳过 → 恢复为待校对并重新匹配
        row.matchStatus = 'pending';
        row.edited = false;
        refreshRowMatch(row);
      } else {
        row.matchStatus = 'skipped';
        row.edited = true;
        savePending();
      }
    }
    function revertVerifyRow(row){
      row.matchStatus = 'pending';
      row.baseId = null;
      row.baseModel = null;
      row.matchScore = 0;
      row.edited = false; // 重置为未编辑，允许重新自动匹配
      refreshRowMatch(row); // 重新扫描分类+型号，刷新候选列表和匹配判定
    }
    // 还原商家原始数据（型号/品牌/价格/备注）回到导入时初始状态，并重跑匹配
    function restoreMerchantOriginal(row){
      if (!row._original) { ElementPlus.ElMessage.warning('此批次无原始数据，无法还原'); return; }
      const o = row._original;
      row.merchantModel = o.merchantModel;
      row.brand = o.brand;
      row.price = o.price;
      row.remark = o.remark;
      row.edited = true;
      refreshRowMatch(row, true);
      ElementPlus.ElMessage.success('已恢复商家原始数据');
    }
    // 单字段还原商家原始数据（仅改对应字段，无重匹配开销；型号/价格文本框后小图标用）
    function restoreMerchantFieldOriginal(row, field){
      if (!row._original) { ElementPlus.ElMessage.warning('此批次无原始数据'); return; }
      if (!(field in row._original)) return;
      const v = row._original[field];
      row[field] = v;
      // 清除草稿态，避免显示层覆盖真实值（尤其是 price 的 priceDisplay 草稿机制）
      if (field === 'price') row.priceDisplay = null;
      row.edited = true;
      if (field === 'merchantModel') refreshRowMatch(row, true); // 型号变更才重跑匹配
      savePending();
      // 强制提示恢复成功（调试用，用户看不见草稿态）
      let label = field==='merchantModel'?'型号名称':(field==='price'?'价格':field);
      ElementPlus.ElMessage.success('已恢复商家原'+label+(v!=null?'（'+v+'）':''));
    }
    function refreshRowMatch(row, force = false){
      // 未手动选分类 → 全库搜索自动识别分类（不再用关键词猜单一分类，避免猜错就全错）
      const userCat = row.catKey;
      let catKey = userCat;
      let candidates = [];
      let best = null;
      if (catKey){
        // 用户已手动选分类：只在当前分类下打分
        candidates = scoreBaseCandidates(catKey, row.merchantModel, row.brand, 10);
        best = candidates[0] || null;
      } else {
        // 未选分类：全库 10 分类 × top10 合并取全局 top10
        const auto = autoMatchMerchantRow(row.merchantModel, row.brand);
        candidates = auto.candidates || [];
        best = candidates[0] || null;
        if (best) catKey = best.catKey;
      }
      row.candidates = candidates;
      // 是否应该自动选择最佳匹配：
      //   - 用户没有手动在下拉框里选过候选（matchStatus !== 'manual'）
      //   - 或者用户主动触发了强制刷新（force = true，如切换分类、改型号、点刷新）
      const shouldAutoSelect = row.matchStatus !== 'manual' || force;
      if (best) {
        // 如果用户手动在左侧选了分类，这里就信任这个分类（不再自动改 catKey）
        if (!row.catKey && catKey) row.catKey = catKey;
        if (shouldAutoSelect) {
          // 总是自动填入最高相似度候选（不留空）；状态按分数标：≥95 自动 / 其余待校对
          row.baseId     = best.baseId;
          row.baseModel  = best.baseModel;
          row.matchScore = best.score;
          row.matchStatus = best.score >= MATCH_THRESHOLD_AUTO ? 'auto' : 'pending';
        } else {
          // 用户已手动选过候选 → 只更新当前选中项的分数和名称，不重置 baseId
          const cur = candidates.find(c => c.baseId === row.baseId);
          if (cur) { row.matchScore = cur.score; row.baseModel = cur.baseModel; }
        }
      } else {
        if (shouldAutoSelect) {
          row.baseId = null; row.baseModel = null; row.matchScore = 0; row.matchStatus='pending';
        }
      }
      // 候选为空且行未匹配时才提示"未找到相似型号"；已有匹配（baseId）的行不拦入库
      row.error = row.price<=0 ? '价格为空/为0，请补充'
                : !catKey ? '无法自动识别分类，请在左侧选择分类'
                : (!candidates.length && !row.baseId) ? '当前分类下未找到相似型号，可换分类或在基础库中先行录入'
                : null;
      row.edited = true;
      savePending();
    }
    function editVerifyCell(row, field, value){
      row[field] = value;
      row.edited = true;
      if (field === 'price'){
        // 仅去除所有语言字母，保留数字和所有标点符号
        const cleaned = String(value == null ? '' : value).replace(/\p{L}/gu, '');
        // 提取纯数字部分（仅数字、小数点、正负号）用于解析
        const numericPart = cleaned.replace(/[^0-9.+\-]/g, '');
        // 半输入态判断：含标点符号、末尾小数点、多个小数点、仅有符号无数字
        const hasExtraChars = cleaned !== numericPart;
        const endsWithDot = numericPart.endsWith('.');
        const dotCount = (numericPart.match(/\./g) || []).length;
        const multipleDots = dotCount > 1;
        const onlySigns = numericPart === '' || numericPart === '-' || numericPart === '+' || numericPart === '.';
        const n = parseFloat(numericPart);
        if (onlySigns || endsWithDot || multipleDots || hasExtraChars){
          // 草稿态：保留原始字符串（含标点符号），暂不下放为 price
          row.priceDisplay = cleaned;
          row.price = null;
        } else if (!isNaN(n)){
          row.price = n;
          row.priceDisplay = null;
        } else {
          row.priceDisplay = cleaned;
          row.price = null;
        }
        row.error = (row.price == null || row.price <= 0) && numericPart !== '' ? '价格需为有效数字' : null;
      }
      savePending();
    }
    function setVerifyCat(row, catKey){
      row.catKey = catKey;
      row.edited = true;
      savePending();
    }

    // —— 确认入库（移到diy_merchant_quotes，状态on上架）
    function confirmReadyToQuotes(){
      const b = verifyActiveBatch(); if(!b) return;
      const ready = b.rows.filter(r => !getQuoteBlockReason(r));
      if (!ready.length){ ElementPlus.ElMessage.warning('当前批次无可入库的条目（需已匹配且无错误）'); return; }
      // 最后一步：批量中若有未填写价格的行 → 改用确认弹窗（确定入库 / 取消入库）
      const emptyPrice = ready.filter(r => isQuotePriceEmpty(r));
      const hasEmpty = emptyPrice.length > 0;
      const msg = hasEmpty
        ? `确认将 ${ready.length} 条已匹配条目入库到商家报价库？其中 ${emptyPrice.length} 条未填写价格。`
        : `确认将 ${ready.length} 条已匹配条目入库到商家报价库？（DIY工作台可见上架状态的条目）`;
      ElementPlus.ElMessageBox.confirm(
        msg,
        hasEmpty ? '未填写价格' : '确认入库',
        { type:'warning', confirmButtonText: hasEmpty ? '确定入库' : '确认入库', cancelButtonText: hasEmpty ? '取消入库' : '取消' }
      ).then(()=>{
        const ts = Date.now();
        let added = 0, dupWarn = 0;
        for (const r of ready){
          // 避免重复入库：同一batchId+rowNum已存在则跳过
          const exist = merchantQuotes.value.find(q =>
            q.baseId===r.baseId && q.merchantModel===r.merchantModel && q.price===r.price
          );
          if (exist){ dupWarn++; continue; }
          // 携带原始备份（与批次列表 restoreMerchantFieldOriginal 数据一致，供编辑弹窗 ↶ 返还）
          const orig = r._original || { merchantModel:r.merchantModel, brand:r.brand, price:r.price, remark:r.remark };
          const q = {
            id: genQuoteId(),
            baseId: r.baseId || null,
            catKey: r.catKey,
            merchantModel: r.merchantModel,
            brand: r.brand,
            price: Number(r.price) || 0,
            remark: r.remark || '',
            status: 'on',
            _original: { merchantModel:orig.merchantModel, brand:orig.brand, price:orig.price, remark:orig.remark },
            source: { fileName:b.fileName, batchId:b.batchId, rowNum:r.rowNum },
            matchedAt: (r.matchStatus==='auto'||r.matchStatus==='manual') ? ts : null,
            confirmedAt: ts,
            createdAt: ts, updatedAt: ts
          };
          merchantQuotes.value.push(q);
          r.matchStatus = 'confirmed';
          added++;
        }
        saveQuotes(); savePending();
        let msg = `成功入库 ${added} 条`;
        if (dupWarn) msg += `，跳过 ${dupWarn} 条重复记录`;
        ElementPlus.ElMessage.success(msg);
      }).catch(()=>{});
    }
    // 入库判定（实时计算，不信任可能过期的 row.error 持久化值）
    function getQuoteBlockReason(row){
      if (row.matchStatus === 'skipped') return '已跳过';
      if (row.matchStatus === 'confirmed') return '已入库';
      if (!String(row.merchantModel || '').trim()) return '商家型号为空，请补充';
      if (!row.baseId) return '未选择基础型号';
      // 注意：价格检查不在这里硬拦截，放到入库流程最后做"未填写价格是否入库"的确认弹窗
      return null;
    }
    // 价格是否为空（实时判定）
    function isQuotePriceEmpty(row){
      return row.price == null || row.price === '' || !(Number(row.price) > 0);
    }
    // 单条确认入库（操作列 ✅入库 按钮）
    function confirmSingleReadyToQuotes(row){
      const blockReason = getQuoteBlockReason(row);
      if (blockReason) {
        ElementPlus.ElMessage.warning(`无法入库：${blockReason}`);
        return;
      }
      const b = verifyActiveBatch(); if(!b) return;
      // 最后一步：价格为空 → 确认是否入库
      if (isQuotePriceEmpty(row)){
        ElementPlus.ElMessageBox.confirm(
          `条目「${row.merchantModel}」未填写价格，是否入库？`,
          '未填写价格', { type:'warning', confirmButtonText:'确定入库', cancelButtonText:'取消入库' }
        ).then(()=>{ doConfirmSingleQuotes(row, b); }).catch(()=>{});
        return;
      }
      doConfirmSingleQuotes(row, b);
    }
    function doConfirmSingleQuotes(row, b){
      const exist = merchantQuotes.value.find(q =>
        q.baseId===row.baseId && q.merchantModel===row.merchantModel && q.price===row.price
      );
      if (exist){ ElementPlus.ElMessage.warning('该条目已入库（型号+价格重复）'); return; }
      const ts = Date.now();
      // 携带原始备份（与批次列表 restoreMerchantFieldOriginal 数据一致，供编辑弹窗 ↶ 返还）
      const orig = row._original || { merchantModel:row.merchantModel, brand:row.brand, price:row.price, remark:row.remark };
      merchantQuotes.value.push({
        id: genQuoteId(),
        baseId: row.baseId || null,
        catKey: row.catKey,
        merchantModel: row.merchantModel,
        brand: row.brand,
        price: Number(row.price) || 0,
        remark: row.remark || '',
        status: 'on',
        _original: { merchantModel:orig.merchantModel, brand:orig.brand, price:orig.price, remark:orig.remark },
        source: { fileName:b.fileName, batchId:b.batchId, rowNum:row.rowNum },
        matchedAt: ts,
        confirmedAt: ts,
        createdAt: ts, updatedAt: ts
      });
      row.matchStatus = 'confirmed';
      saveQuotes(); savePending();
      ElementPlus.ElMessage.success(`已入库：${row.merchantModel}`);
    }

    // —— 批次操作
    function openVerifyBatch(b){
      // toggle：再点一次已选中的批次 → 退出选中
      if (verifyActiveBatchId.value === b.batchId) {
        verifyActiveBatchId.value = null;
      } else {
        verifyActiveBatchId.value = b.batchId;
      }
      verifyStatusFilter.value='all'; verifyCatFilter.value='all'; verifyKeyword.value='';
    }
    function closeVerifyBatch(b){ b.status = 'closed'; savePending(); if (verifyActiveBatchId.value===b.batchId) verifyActiveBatchId.value=null; }
    function reopenVerifyBatch(b){ b.status = 'active'; savePending(); if (!verifyActiveBatchId.value) verifyActiveBatchId.value = b.batchId; }
    function renameVerifyBatch(b){
      const v = String(verifyRenameVal.value || '').trim();
      if (!v){ ElementPlus.ElMessage.warning('名称不能为空'); return; }
      if (v.length > 120){ ElementPlus.ElMessage.warning('名称过长（最多120字）'); return; }
      b.fileName = v;
      verifyRenamingId.value = null;
      savePending();
      ElementPlus.ElMessage.success('已更新');
    }
    // 批次重命名：输入框失焦 → 退出编辑（✓/✕按钮已用 mousedown.prevent 阻止 blur）
    function onVerifyRenameBlur(b){ verifyRenamingId.value = null; }
    function deleteVerifyBatch(b){
      // 批次与其已入库报价绑定：删除批次时同步删除该批次对应的报价
      const esc = (s)=>String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const refQuotes = merchantQuotes.value.filter(q => q.source && q.source.batchId === b.batchId);
      const msg = refQuotes.length
        ? `确定删除批次「<b style="color:#409eff">${esc(b.fileName)}</b>」？并将同步删除该批次对应的 <b style="color:#f56c6c">${refQuotes.length} 条</b>已入库报价。`
        : `确定删除批次「<b style="color:#409eff">${esc(b.fileName)}</b>」？`;
      ElementPlus.ElMessageBox.confirm(msg, '删除批次', {type:'warning', dangerouslyUseHTMLString:true}).then(()=>{
        const idx = quoteBatches.value.indexOf(b);
        if (idx>=0) quoteBatches.value.splice(idx,1);
        if (verifyActiveBatchId.value===b.batchId) verifyActiveBatchId.value=null;
        if (refQuotes.length){
          const set = new Set(refQuotes);
          merchantQuotes.value = merchantQuotes.value.filter(q => !set.has(q));
          saveQuotes();
        }
        savePending();
        ElementPlus.ElMessage.success(refQuotes.length ? `批次已删除，并移除 ${refQuotes.length} 条关联报价` : '批次已删除');
      }).catch(()=>{});
    }

    // —— 已入库报价管理
    const quotesViewOpen = ref(false);  // 报价库列表折叠态
    function deleteMerchantQuote(q){
      ElementPlus.ElMessageBox.confirm(`确认删除报价「${q.merchantModel}」？此操作会将此型号返还所属批次并标记为跳过状态。`, '删除报价', {type:'warning'}).then(()=>{
        const idx = merchantQuotes.value.indexOf(q);
        if (idx>=0) merchantQuotes.value.splice(idx,1);
        restoreQuoteToBatch(q);  // 回到原批次并设为跳过
        saveQuotes();
        ElementPlus.ElMessage.success('已删除');
      }).catch(()=>{});
    }
    // 删除报价时，把对应行恢复到原批次并设为跳过状态
    function restoreQuoteToBatch(q){
      if (!q.source || !q.source.batchId) return;
      const b = quoteBatches.value.find(b => b.batchId === q.source.batchId);
      if (!b) return;
      const r = b.rows.find(r => r.rowNum === q.source.rowNum);
      if (!r) return;
      r.matchStatus = 'skipped';
      r.edited = true;
      savePending();
    }
    function toggleQuoteStatus(q){
      q.status = q.status==='on' ? 'off' : 'on';
      q.updatedAt = Date.now();
      saveQuotes();
    }
    function clearAllMerchantQuotes(){
      if(!merchantQuotes.value.length){ ElementPlus.ElMessage.info('报价库为空'); return; }
      ElementPlus.ElMessageBox.confirm(`确认清空全部 ${merchantQuotes.value.length} 条已入库报价？此操作不可恢复。`, '清空报价库', {type:'warning'}).then(()=>{
        merchantQuotes.value = [];
        saveQuotes();
        ElementPlus.ElMessage.success('已清空');
      }).catch(()=>{});
    }
    // —— 批量操作
    const quoteSelection = ref([]);  // 选中行
    const quoteBatchMode = ref(false);  // 批量操作模式
    function toggleQuoteSelect(q){
      const idx = quoteSelection.value.indexOf(q);
      if (idx >= 0) quoteSelection.value.splice(idx, 1);
      else quoteSelection.value.push(q);
    }
    function isQuoteSelected(q){ return quoteSelection.value.indexOf(q) >= 0; }
    function enterBatchMode(){ quoteBatchMode.value = true; }
    function exitBatchMode(){ quoteBatchMode.value = false; quoteSelection.value = []; }
    // 收起/展开报价库：收起时自动退出批量操作模式并清空选中
    function toggleQuotesView(){
      if (quotesViewOpen.value) exitBatchMode();
      quotesViewOpen.value = !quotesViewOpen.value;
    }
    function quoteRowClassName({row}){ return isQuoteSelected(row) ? 'quote-row-selected' : ''; }
    // 报价库详情：根据 baseId 去基础库找对应型号，复用各分类的 showXxxDetail 弹窗
    function showQuoteLibDetail(q){
      if(!q) return;
      if(!q.baseId && !q.baseModel){
        ElementPlus.ElMessage.info('该报价未匹配基础型号，无法查看详情');
        return;
      }
      const list = (q.catKey && PARTS_REF[q.catKey]) ? (PARTS_REF[q.catKey].value || []) : [];
      let part = null;
      if(list.length){
        if(q.baseId != null) part = list.find(p => p.id === q.baseId) || null;
        if(!part && q.baseModel) part = list.find(p => p.name === q.baseModel) || null;
      }
      if(!part){ ElementPlus.ElMessage.info('基础库中未找到对应型号'); return; }
      const detailMap = {
        cpu:showDetail, gpu:showGpuDetail, mb:showMbDetail, ram:showRamDetail,
        ssd:showSsdDetail, psu:showPsuDetail, cooler:showCoolerDetail,
        fan:showFanDetail, case:showCaseDetail, acc:showAccDetail
      };
      const fn = detailMap[q.catKey];
      if(fn) fn(part);
      else ElementPlus.ElMessage.info('该分类暂不支持详情查看');
    }

    // —— 快捷裸标添加（匹配表格商家型号列的铅笔按钮）：选择分类 + 型号名称 + 简介，裸标入库
    const quickAddDlg = ref({ visible:false, catKey:'', name:'', detail:'' });
    function openQuickAdd(row){
      quickAddDlg.value = {
        visible: true,
        catKey: (row && row.catKey) || (row && row.colKey) || '',
        name: (row && (row.merchantModel||row.name)) || '',
        detail: ''
      };
    }
    // 各分类裸标行结构：品牌/系列/规格等择机字段全部置空，仅名称+详情
    const QUICK_BARE_FIELDS = {
      cpu:   { brand:'', series:'', gen:'', suffix:'' },
      gpu:   { brand:'', series:'', model:'', vram:'', power:'' },
      mb:    { platform:'', socket:'', chipset:'', size:'', memType:'', ramCount:'', powerLevel:'' },
      ram:   { ddr:'', speed:'', cl:'', vendor:'', capacity:'' },
      ssd:   { type:'', model:'', protocol:'', gen:'', rpm:'', capacity:'', vendor:'' },
      psu:   { watt:'', size:'', vgaPower:[], efficiency:'', cable:'' },
      cooler:{ type:'', subType:'', tower:'', waterType:'', sockets:[] },
      fan:   { size:'', thickness:'', light:'' },
      case:  { shape:'', board:'', pcie:'', ss25:'', hd35:'', coolerHeight:'', gpuLen:'', gpuWid:'', gpuHig:'', radSize:[], psuSize:'' },
      acc:   {}
    };
    const QUICK_SAVE_MAP = { cpu:save, gpu:gpuSave, mb:mbSave, ram:ramSave, ssd:ssdSave, psu:psuSave, cooler:coolerSave, fan:fanSave, case:caseSave, acc:accSave };
    function confirmQuickAdd(){
      const d = quickAddDlg.value;
      if(!d.catKey){ ElementPlus.ElMessage.warning('请选择硬件分类'); return; }
      const name = (d.name||'').trim();
      if(!name){ ElementPlus.ElMessage.warning('请填写型号名称'); return; }
      const list = PARTS_REF[d.catKey];
      const saveFn = QUICK_SAVE_MAP[d.catKey];
      if(!list){ ElementPlus.ElMessage.warning('该分类数据不存在'); return; }
      list.value.push({
        id: Date.now(),
        ...(QUICK_BARE_FIELDS[d.catKey] || {}),
        name: name,
        detail: (d.detail||'').trim(),
        specs: {},
        offline: false,
        createdAt: Date.now()
      });
      if(saveFn) saveFn().then(() => {
        ElementPlus.ElMessage.success('已添加到基础数据库');
      });
      d.visible = false;
    }
    // 批量模式下点型号格整格切换选中
    function onQuoteCellClick(row, column){
      if(!quoteBatchMode.value) return;
      if(column.label !== '型号') return;
      toggleQuoteSelect(row);
    }
    // 全选/取消全选（当前筛选结果）
    const quoteAllSelected = computed(() => {
      const list = filteredMerchantQuotes.value;
      return list.length > 0 && list.every(q => quoteSelection.value.indexOf(q) >= 0);
    });
    function toggleQuoteSelectAll(){
      if(quoteAllSelected.value){
        const set = new Set(filteredMerchantQuotes.value);
        quoteSelection.value = quoteSelection.value.filter(q => !set.has(q));
      } else {
        const set = new Set(quoteSelection.value);
        for(const q of filteredMerchantQuotes.value){ if(!set.has(q)) quoteSelection.value.push(q); }
      }
    }
    // —— 报价库筛选
    const quoteCatFilter = ref('all');     // all / catKey
    const quoteStatusFilter = ref('all');  // all / on / off
    const quoteSourceFilter = ref('all');  // all / fileName
    const quoteKeyword = ref('');
    const quoteSort = ref('default');  // default / asc(价格低→高) / desc(价格高→低)
    const filteredMerchantQuotes = computed(() => {
      const list = merchantQuotes.value.filter(q => {
        if (quoteCatFilter.value !== 'all' && q.catKey !== quoteCatFilter.value) return false;
        if (quoteStatusFilter.value !== 'all' && q.status !== quoteStatusFilter.value) return false;
        if (quoteSourceFilter.value !== 'all'){
          const src = q.source && q.source.fileName ? q.source.fileName : '';
          if (src !== quoteSourceFilter.value) return false;
        }
        if (quoteKeyword.value){
          const kw = String(quoteKeyword.value).toLowerCase();
          const hay = (q.merchantModel + ' ' + (q.remark||'')).toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
      if (quoteSort.value === 'asc' || quoteSort.value === 'desc') {
        const mul = quoteSort.value === 'asc' ? 1 : -1;
        list.sort((a, b) => {
          const pa = parseFloat(a.price) || 0;
          const pb = parseFloat(b.price) || 0;
          return (pa - pb) * mul || String(a.merchantModel).localeCompare(String(b.merchantModel));
        });
      }
      return list;
    });
    // 报价库分页：与其他列表统一使用 el-pagination（默认每页50条）
    const quotePageSize = ref(50);
    const quoteCurrentPage = ref(1);
    const quoteTotalPages = computed(() => Math.max(1, Math.ceil(filteredMerchantQuotes.value.length / quotePageSize.value)));
    const pagedMerchantQuotes = computed(() => {
      const start = (quoteCurrentPage.value - 1) * quotePageSize.value;
      if (start >= filteredMerchantQuotes.value.length) return [];
      return filteredMerchantQuotes.value.slice(start, start + quotePageSize.value);
    });
    const goQuotePageInput = ref('');
    const jumpQuotePage = () => {
      const n = parseInt(goQuotePageInput.value, 10);
      if (!n || n < 1) return;
      quoteCurrentPage.value = Math.min(n, quoteTotalPages.value);
      goQuotePageInput.value = '';
    };
    // 筛选条件/关键词变化 → 回到第一页；总页数收缩 → 夹取到有效页
    watch([quoteCatFilter, quoteStatusFilter, quoteSourceFilter, quoteKeyword], () => { quoteCurrentPage.value = 1; });
    watch(quoteTotalPages, (t) => { if (quoteCurrentPage.value > t) quoteCurrentPage.value = t; });
    // 报价库各分类数量统计（悬浮标签展示）
    const quoteCatStats = computed(() => {
      const s = { cpu:0, gpu:0, mb:0, ram:0, ssd:0, psu:0, cooler:0, fan:0, case:0, acc:0 };
      for (const q of merchantQuotes.value){
        const k = q.catKey;
        if (k && Object.prototype.hasOwnProperty.call(s, k)) s[k]++;
      }
      return s;
    });
    const quoteSourceOptions = computed(() => {
      const set = new Set();
      for (const q of merchantQuotes.value){
        if (quoteCatFilter.value !== 'all' && q.catKey !== quoteCatFilter.value) continue;
        if (q.source && q.source.fileName) set.add(q.source.fileName);
      }
      return [...set];
    });
    function batchQuoteStatus(status){
      const list = quoteSelection.value;
      if(!list.length){ ElementPlus.ElMessage.warning('请先选择行'); return; }
      const label = status==='on' ? '上架' : '下架';
      ElementPlus.ElMessageBox.confirm(`确认将 ${list.length} 条报价${label}？`, '批量操作', {type:'warning'}).then(()=>{
        for(const q of list){ q.status = status; q.updatedAt = Date.now(); }
        saveQuotes();
        ElementPlus.ElMessage.success(`已${label} ${list.length} 条`);
      }).catch(()=>{});
    }
    function batchDeleteQuotes(){
      const list = quoteSelection.value;
      if(!list.length){ ElementPlus.ElMessage.warning('请先选择行'); return; }
      ElementPlus.ElMessageBox.confirm(`确认删除选中的 ${list.length} 条报价？此操作会将相关型号返还所属批次并标记为跳过状态。`, '批量删除', {type:'warning'}).then(()=>{
        const set = new Set(list);
        for (const q of list) restoreQuoteToBatch(q);  // 批量回写到原批次并设为跳过
        merchantQuotes.value = merchantQuotes.value.filter(q => !set.has(q));
        saveQuotes();
        quoteSelection.value = [];
        ElementPlus.ElMessage.success('已删除');
      }).catch(()=>{});
    }

    // —— 已入库报价编辑
    const quoteEditDlg = ref(null);  // {visible, quote, editCatKey, editModel, editPrice, editStatus, editBaseId, candidates}
    function openQuoteEdit(q){
      // 老数据的 _original 兜底：没有原始备份则用当前值补一份，保证 ↶ 返还按钮可用
      if (!q._original){
        q._original = { merchantModel:q.merchantModel, brand:q.brand, price:q.price, remark:q.remark };
      }
      // 拷贝当前值到编辑态，并加载候选列表
      const candidates = q.catKey ? scoreBaseCandidates(q.catKey, q.merchantModel, q.brand, 10) : [];
      quoteEditDlg.value = {
        visible: true,
        quote: q,
        editCatKey: q.catKey || '',
        editModel: q.merchantModel || '',
        editPrice: q.price != null ? q.price : 0,
        editStatus: q.status || 'on',
        editBaseId: q.baseId || null,
        candidates
      };
    }
    // 编辑弹窗：基础型号匹配下拉（el-select-v2）选项 —— 显示当前分类全部型号并统一打分
    function quoteEditOptions(){
      const d = quoteEditDlg.value; if (!d) return [];
      const catData = d.editCatKey && PARTS_REF[d.editCatKey];
      if (catData && catData.value && catData.value.length){
        const brand = (d.quote && d.quote.brand) || '';
        const scored = scoreBaseCandidates(d.editCatKey, d.editModel, brand, catData.value.length) || [];
        const sm = {}, has = {};
        for (const c of scored){ if (c.baseId != null) sm[c.baseId]=c.score; has[c.baseId]=true; }
        const all = catData.value.map(p => ({
          value:p.id, label:p.name, baseId:p.id, baseModel:p.name,
          score: has[p.id] ? (sm[p.id]||0) : looseBrandScore(brand, p.name),
          catKey:d.editCatKey
        }));
        all.sort((a,b)=> (b.score-a.score) || (a.label<b.label ? -1 : 1));
        return all;
      }
      return d.candidates || [];
    }
    function refreshQuoteEditCandidates(){
      const d = quoteEditDlg.value; if(!d) return;
      d.candidates = d.editCatKey ? scoreBaseCandidates(d.editCatKey, d.editModel, '', 10) : [];
      // 如果当前选中的 baseId 不在新候选列表里，清空
      if(d.editBaseId && !d.candidates.find(c=>c.baseId===d.editBaseId)) d.editBaseId = null;
    }
    function onQuoteEditCatChange(){
      refreshQuoteEditCandidates();
    }
    function onQuoteEditModelChange(){
      refreshQuoteEditCandidates();
    }
    // 编辑弹窗下拉：选择基础型号的那一刻就检查占用并弹三选一（不再等保存时判断）
    function selectQuoteEditBase(v){
      const d = quoteEditDlg.value; if(!d) return;
      if (v != null && v !== d.quote.baseId){
        // 排除本报价来源的批次行：入库后源行仍保留 baseId，不应算作外部占用
        const src = d.quote.source;
        const owners = findBaseOwners(v, null, src ? { batchId:src.batchId, rowNum:src.rowNum } : null);
        if (owners.length){
          confirmBaseOccupied(d.quote.merchantModel, owners,
            ()=>{ // 替换：解除全部占用者后选中
              owners.forEach(o => unbindBaseMatch(o));
              d.editBaseId = v;
            },
            ()=>{ // 重叠：直接选中
              d.editBaseId = v;
            }
          );
          return;
        }
      }
      d.editBaseId = v;
    }
    function saveQuoteEdit(){
      const d = quoteEditDlg.value; if(!d || !d.quote) return;
      // 保存校验：商家型号不能为空、基础型号必须已选择
      if (!String(d.editModel||'').trim()){
        ElementPlus.ElMessage.warning('商家型号不能为空，不允许保存');
        return;
      }
      if (d.editBaseId == null){
        ElementPlus.ElMessage.warning('请先选择基础型号匹配，不允许保存');
        return;
      }
      commitQuoteEdit(d);
    }
    // 编辑弹窗：恢复商家原始值（型号/价格，对应输入框的 ↶ 按钮）
    function restoreQuoteEditField(field){
      const d = quoteEditDlg.value; if(!d) return;
      const o = (d.quote && d.quote._original) || {};
      const has = (k)=> (o[k] !== undefined && o[k] !== null);
      if (field === 'merchantModel'){
        d.editModel = (has('merchantModel') ? o.merchantModel : d.quote.merchantModel) || '';
        onQuoteEditModelChange();
      } else if (field === 'price'){
        d.editPrice = (has('price') ? o.price : d.quote.price) != null ? (has('price') ? o.price : d.quote.price) : '';
      }
    }
    function commitQuoteEdit(d){
      const q = d.quote;
      q.catKey = d.editCatKey || null;
      q.merchantModel = d.editModel;
      q.price = Number(d.editPrice) || 0;
      q.status = d.editStatus || 'on';
      // 更新 baseId/baseModel
      const sel = quoteEditOptions().find(c=>c.value===d.editBaseId);
      if(sel){ q.baseId = sel.value; }
      else { q.baseId = null; }
      q.updatedAt = Date.now();
      // 联动：把匹配信息同步回源批次行，保证商家报价库与匹配列表数据一致
      const src = q.source;
      if (src && src.batchId != null){
        const b = quoteBatches.value.find(x => x.batchId === src.batchId);
        if (b){
          const r = b.rows.find(x => x.rowNum === src.rowNum);
          if (r){
            r.baseId = q.baseId;
            r.baseModel = sel ? sel.baseModel : (r.baseModel || null);
            r.catKey = q.catKey || (sel ? sel.catKey : r.catKey);
            r.edited = true;
          }
        }
        savePending();
      }
      saveQuotes();
      quoteEditDlg.value.visible = false;
      ElementPlus.ElMessage.success('已保存');
    }

    onMounted(async () => {
      // 弹窗遮罩滚动锁：html 是页面滚动容器，EP 只锁 body；
      // 用 MutationObserver 监听遮罩节点是否真实可见，可见时锁 html → 弹窗期间背景不可滚动
      const applyOverlayLock = () => {
        let locked = false;
        document.querySelectorAll('.el-overlay').forEach((o) => {
          if (!locked && o.style.display !== 'none' && getComputedStyle(o).display !== 'none') locked = true;
        });
        document.documentElement.style.overflow = locked ? 'hidden' : '';
      };
      const overlayObserver = new MutationObserver(applyOverlayLock);
      overlayObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
      window.__diyOverlayObserver = overlayObserver;

      // 下拉面板滚轮锁定：鼠标在下拉列表（el-select / el-autocomplete）内滚动，
      // 滚到顶/底后继续滚动不再带动整个页面（阻止 wheel 传递到外层滚动容器）
      document.addEventListener('wheel', (e) => {
        const SEL = '.el-select-dropdown__wrap, .el-select-dropdown .el-scrollbar__wrap, .el-autocomplete-suggestion__wrap, .el-autocomplete-suggestion .el-scrollbar__wrap';
        const el = e.target && e.target.closest ? e.target.closest(SEL) : null;
        if (!el) return;
        const st = el.scrollTop;
        const max = el.scrollHeight - el.clientHeight;
        const atTop = st <= 0.5;
        const atBottom = max - st <= 0.5;
        if ((atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) e.preventDefault();
      }, { passive: false });

      // v20260916：先初始化 dataService（IndexedDB），再迁移，最后加载各类数据
      if (window.dataService) {
        try {
          await dataService.init();
          await dataService.migrateAllFromLS();  // 首次迁移：localStorage → IndexedDB
        } catch(e) { console.warn('[onMounted] dataService 初始化/迁移失败:', e); }
      }
      // 10 类 load 全部 async + dataService，并发加载
      await Promise.all([
        load(), gpuLoad(), mbLoad(), ramLoad(), ssdLoad(),
        psuLoad(), coolerLoad(), fanLoad(), caseLoad(), accLoad()
      ]);
      initBaseDB();
      loadPending();
      loadQuotes();
      // 数据加载完成，关闭启动加载遮罩：确保入场动画/光弧/进度条至少播完整一遍再退场，避免"一闪而过"
      const bootLoading = document.getElementById('boot-loading');
      if (bootLoading){
        const HIDE_DELAY = 460;    // 退场动画时长（毫秒）
        const MIN_SHOW   = 1400;   // 最少展示时长（毫秒）
        const shown = performance.now() - bootStartTime;
        const wait = Math.max(0, MIN_SHOW - shown);
        bootLoading.classList.add('boot-leave');
        setTimeout(() => { bootLoading.style.display = 'none'; }, wait + HIDE_DELAY);
      }
    });

    /* ================================================================
     * 整机配置预设（展示用）—— 独立区块，不与 DIY 工作台耦合
     * · 数据结构：{ id, name, order, parts:[{ cat, name, price }] }
     * · 型号由商家自行填写，价格也由商家自行填写（不走「商家报价库」）
     * · 存储：localStorage（key 已加入备份清单 DIY_BACKUP_KEYS）
     * ================================================================ */
    const PC_PRESETS_KEY = 'diy_pc_presets';
    // 整机展示的分类顺序：CPU→主板→内存→硬盘→显卡→电源→散热→机箱→风扇
    const PRESET_CATS = [
      { key:'cpu',    label:'CPU'  },
      { key:'mb',     label:'主板' },
      { key:'ram',    label:'内存' },
      { key:'ssd',    label:'硬盘' },
      { key:'gpu',    label:'显卡' },
      { key:'psu',    label:'电源' },
      { key:'cooler', label:'散热' },
      { key:'case',   label:'机箱' },
      { key:'fan',    label:'风扇' }
    ];
    const presetCatLabel = (k) => { const c = PRESET_CATS.find(x => x.key === k); return c ? c.label : k; };
    const emptyPresetParts = () => PRESET_CATS.map(c => ({ cat:c.key, name:'', price:0 }));
    // 按固定分类顺序补齐（兼容旧数据 / 未来新增分类）
    const normalizePresetParts = (parts) => {
      const src = Array.isArray(parts) ? parts : [];
      return PRESET_CATS.map(c => {
        const f = src.find(p => p && p.cat === c.key);
        return { cat:c.key, name:(f && f.name) || '', price:Number(f && f.price) || 0 };
      });
    };
    const CN_NUM = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十'];
    const presetDefaultName = (n) => '第' + (CN_NUM[n - 1] || String(n)) + '套预设';
    const DEFAULT_GROUP = '默认分组';
    /* 一套预设可以同时属于多个分组（像一首歌加进多个歌单）；老存档是单个 group 字符串 → 自动包成数组 */
    const normalizeGroups = (p) => {
      let arr = (p && Array.isArray(p.groups)) ? p.groups : [];
      if (!arr.length && p && p.group) arr = [p.group];
      const out = [];
      arr.map((x) => String(x || '').trim()).filter(Boolean).forEach((n) => { if (!out.includes(n)) out.push(n); });
      return out.length ? out : [DEFAULT_GROUP];
    };
    // 首次运行预置 4 套示例预设，便于直观查看卡片展示效果（可直接编辑或删除）
    const seedPcPresets = () => ([
      { id:'demo-1', name:'第一套预设', order:1, parts:[
        { cat:'cpu',    name:'i5-14600KF',        price:1699 },
        { cat:'mb',     name:'B760M 迫击炮 WIFI', price:1099 },
        { cat:'ram',    name:'DDR5 6000 16G×2',   price:699  },
        { cat:'ssd',    name:'1TB PCIe4.0 NVMe',  price:499  },
        { cat:'gpu',    name:'RTX 4070 Super',    price:4799 },
        { cat:'psu',    name:'额定 750W 金牌',    price:459  },
        { cat:'cooler', name:'360 一体式水冷',    price:399  },
        { cat:'case',   name:'中塔侧透机箱',      price:299  },
        { cat:'fan',    name:'ARGB 120mm ×3',     price:129  }
      ] },
      { id:'demo-2', name:'第二套预设', order:2, parts:[
        { cat:'cpu',    name:'Ryzen 9 7950X',     price:3299 },
        { cat:'mb',     name:'X670E 主板',        price:2299 },
        { cat:'ram',    name:'DDR5 6000 32G×2',   price:1399 },
        { cat:'ssd',    name:'2TB PCIe4.0 NVMe',  price:899  },
        { cat:'gpu',    name:'RTX 4080 Super',    price:8699 },
        { cat:'psu',    name:'额定 850W 金牌',    price:699  },
        { cat:'cooler', name:'360 一体式水冷',    price:599  },
        { cat:'case',   name:'全塔侧透机箱',      price:599  },
        { cat:'fan',    name:'ARGB 140mm ×4',     price:199  }
      ] },
      { id:'demo-3', name:'第三套预设', order:3, parts:[
        { cat:'cpu',    name:'i3-12100',          price:799  },
        { cat:'mb',     name:'H610M 主板',        price:499  },
        { cat:'ram',    name:'DDR4 3200 8G×2',    price:229  },
        { cat:'ssd',    name:'500G PCIe3.0 NVMe', price:259  },
        { cat:'gpu',    name:'核显（无需独显）',  price:0    },
        { cat:'psu',    name:'额定 500W 铜牌',    price:259  },
        { cat:'cooler', name:'原装风冷',          price:99   },
        { cat:'case',   name:'办公小机箱',        price:159  },
        { cat:'fan',    name:'机箱风扇 ×1',       price:29   }
      ] },
      { id:'demo-4', name:'第四套预设', order:4, parts:[
        { cat:'cpu',    name:'i5-13490F',         price:1199 },
        { cat:'mb',     name:'B760M 主板',        price:799  },
        { cat:'ram',    name:'DDR4 3200 16G×2',   price:399  },
        { cat:'ssd',    name:'1TB PCIe4.0 NVMe',  price:399  },
        { cat:'gpu',    name:'RTX 4060 Ti',       price:2999 },
        { cat:'psu',    name:'额定 650W 金牌',    price:399  },
        { cat:'cooler', name:'240 一体式水冷',    price:299  },
        { cat:'case',   name:'海景房机箱',        price:399  },
        { cat:'fan',    name:'ARGB 120mm ×4',     price:159  }
      ] }
    ]);
    const loadPcPresets = () => {
      try {
        const raw = localStorage.getItem(PC_PRESETS_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) {
            return arr.map((p, i) => ({
              id: p.id || ('p-' + Date.now() + '-' + i),
              name: p.name || presetDefaultName(i + 1),
              order: i + 1,
              parts: normalizePresetParts(p.parts),
              /* 每套预设所属分组（可多个）；老存档的单 group 字段会自动迁移成数组 */
              groups: normalizeGroups(p),
              /* 每张预设各自的闪卡状态必须一起读回来：之前这里只挑了四个字段，
                 导致每次启动都把各卡设置清空、全部重发默认卡（看起来"全都一样"） */
              card: (p && p.card && p.card.P) ? p.card : null
            }));
          }
        }
      } catch (e) {}
      return seedPcPresets();
    };
    const pcPresets = ref(loadPcPresets());
    pcPresets.value.forEach((p) => { p.groups = normalizeGroups(p); delete p.group; });
    const savePcPresets = () => { try { localStorage.setItem(PC_PRESETS_KEY, JSON.stringify(pcPresets.value)); } catch (e) {} };
    /* 分组：一套预设可同时出现在多个分组里；顺序按首次出现排 */
    const openedGroup = ref(null);      // 平铺模式下当前打开的分组名（null = 停在收藏夹层）
    const presetGroups = computed(() => {
      const m = new Map();
      pcPresets.value.forEach((p) => {
        normalizeGroups(p).forEach((g) => {
          if (!m.has(g)) m.set(g, []);
          m.get(g).push(p);
        });
      });
      return Array.from(m, ([name, list]) => ({ name, list }));
    });
    const openedGroupData = computed(() => presetGroups.value.find((g) => g.name === openedGroup.value) || null);
    const openGroup = (name) => { openedGroup.value = name; nextTick(renderMinis); };
    const closeGroup = () => { openedGroup.value = null; };
    /* 分组下拉的可选项：已有预设的分组 + 用户手动新建过（暂时还空）的分组 */
    const presetExtraGroups = ref((() => {
      try {
        const a = JSON.parse(localStorage.getItem('diy_preset_groups') || '[]');
        return Array.isArray(a) ? a.map(String).filter(Boolean) : [];
      } catch (e) { return []; }
    })());
    const savePresetExtraGroups = () => { try { localStorage.setItem('diy_preset_groups', JSON.stringify(presetExtraGroups.value)); } catch (e) {} };
    const groupOptions = computed(() => {
      const set = new Set([DEFAULT_GROUP]);
      presetGroups.value.forEach((g) => set.add(g.name));
      presetExtraGroups.value.forEach((n) => set.add(n));
      return Array.from(set);
    });
    // 预设列表排列方式：grid = 平铺网格 / stack = 叠放（斗地主式扇形叠压，悬停那张完整展开）
    const presetLayout = ref((() => { try { return localStorage.getItem('diy_preset_layout') === 'stack' ? 'stack' : 'grid'; } catch (e) { return 'grid'; } })());
    const setPresetLayout = (v) => {
      presetLayout.value = v === 'stack' ? 'stack' : 'grid';
      try { localStorage.setItem('diy_preset_layout', presetLayout.value); } catch (e) {}
    };
    /* 排列方式从按钮展开菜单里选（以后加新排列方式，只往菜单里补一项即可） */
    const presetLayoutMenuOpen = ref(false);
    const pickPresetLayout = (v) => {
      presetLayoutMenuOpen.value = false;
      /* 重新选「平铺」时回到分组收藏夹这一层（不会停在上次打开的分组里） */
      if (v !== 'stack') openedGroup.value = null;
      setPresetLayout(v);
    };
    // 闪卡：每张整机预设各有一张自己的闪卡（p.card 存该卡的引擎状态，随预设一起落盘）。
    // 列表里平铺迷你闪卡 → 点一下放大成主卡 → 主卡右上角「闪卡设置」进入该卡专属编辑。
    const flashCardMode = ref(false);   // 闪卡视图打开（主卡展示 或 编辑中）
    const mainCardId = ref(null);       // 当前主卡对应的预设 id
    const holoEditing = ref(false);     // 是否已展开右侧参数面板（true = 闪卡设置里；false = 只看主卡）
    let holoSeed = null;                // 引擎出厂状态（首次 init 后抓一份，当新卡的底子）
    const holoRootEl = () => document.getElementById('holo-root');
    const presetTotal = (p) => (p && Array.isArray(p.parts) ? p.parts.reduce((s, r) => s + (Number(r.price) || 0), 0) : 0);
    // 预设名 / 总价写进卡的模板文字：改了预设信息后，卡片展示跟着变
    const syncCardText = (p) => {
      if (!p || !p.card || !p.card.P || !p.card.P.tplData) return;
      p.card.P.tplData.title = p.name || '';
      p.card.P.tplData.price = '¥' + formatPriceNum(presetTotal(p));
    };
    // ---- 迷你闪卡渲染（节流：拖滑杆时 onSave 每帧都来，别每帧都重铺） ----
    /* 一套预设可能同时出现在多个分组里（多个 DOM 副本），所以每个 id 存一组元素 */
    const miniEls = new Map();
    const setMiniEl = (p, el) => {
      if (!el) return;
      let set = miniEls.get(p.id);
      if (!set) { set = new Set(); miniEls.set(p.id, set); }
      set.add(el);
      renderOneMini(p, el);
    };
    const renderOneMini = (p, el) => {
      if (!el || !p.card || !p.card.P || !window.HoloCard) return;
      try { window.HoloCard.renderMini(el, p.card); } catch (e) {}
    };
    let miniLast = 0, miniTrail = null;
    const renderMinisNow = () => {
      miniLast = Date.now();
      pcPresets.value.forEach((p) => {
        const set = miniEls.get(p.id);
        if (!set) return;
        [...set].forEach((el) => {
          if (!el.isConnected) { set.delete(el); return; }   // 视图切换后已卸载的副本
          renderOneMini(p, el);
        });
        if (!set.size) miniEls.delete(p.id);
      });
    };
    const renderMinis = () => {
      const gap = Date.now() - miniLast;
      if (gap < 300) { clearTimeout(miniTrail); miniTrail = setTimeout(renderMinisNow, 300 - gap); return; }
      renderMinisNow();
    };
    // 给还没有闪卡状态的预设发一张（底子取引擎出厂状态，文字用该预设的名字/总价）
    const seedAllCards = () => {
      if (!holoSeed) return;
      let changed = false;
      pcPresets.value.forEach((p) => {
        if (!p.card || !p.card.P) {
          p.card = JSON.parse(JSON.stringify(holoSeed));
          syncCardText(p);
          changed = true;
        }
      });
      if (changed) { savePcPresets(); nextTick(renderMinis); }
    };
    // 引擎每次改动落盘：写回当前主卡的 p.card（迷你卡的刷新交给 pcPresets 的深度 watch）
    const onHoloSave = () => {
      const p = pcPresets.value.find((x) => x.id === mainCardId.value);
      if (!p || !window.HoloCard) return;
      try { p.card = window.HoloCard.exportState(); } catch (e) {}
      savePcPresets();
    };
    // 确保引擎已初始化（Vue 重建 DOM 后会真正重新执行，已初始化的节点直接跳过）
    const ensureHolo = () => {
      const el = holoRootEl();
      if (!el || !window.HoloCard) return null;
      if (!el.__holoInited) {
        try { window.HoloCard.init(el, { onSave: onHoloSave }); }
        catch (e) {
          console.error('[闪卡初始化]', e);
          alert('闪卡初始化报错（请把这段内容截图发给我）：\n' + (e && (e.stack || e.message) || e));
          return null;
        }
        if (!holoSeed) { try { holoSeed = window.HoloCard.exportState(); } catch (e) {} }
        seedAllCards();
      }
      return el;
    };
    // 点迷你卡 → 放大成主卡（card-only 模式：右侧参数面板先不出现）
    const openMainCard = (p) => {
      if (!p) return;
      seedAllCards();
      mainCardId.value = p.id;
      holoEditing.value = false;
      flashCardMode.value = true;
      document.body.classList.add('holo-wide');
      nextTick(() => {
        const el = ensureHolo();
        if (!el) return;
        el.classList.add('card-only');
        try {
          if (p.card && p.card.P) window.HoloCard.setState(JSON.parse(JSON.stringify(p.card)));
          else { p.card = window.HoloCard.exportState(); syncCardText(p); savePcPresets(); }
        } catch (e) {
          console.error('[闪卡切换]', e);
          alert('闪卡状态切换报错（请把这段内容截图发给我）：\n' + (e && (e.stack || e.message) || e));
        }
      });
    };
    // 主卡右上角「闪卡设置」：展开右侧参数面板（v-pre 区域里的按钮走 window 桥）
    const openHoloEdit = () => {
      const el = holoRootEl();
      if (el) el.classList.remove('card-only');
      holoEditing.value = true;
    };
    window.__holoEditClick = openHoloEdit;
    /* 返回按钮逐级退：闪卡设置 → 主卡展示 → 预设列表 */
    const holoBack = () => {
      if (holoEditing.value) {
        holoEditing.value = false;
        /* 从层级设置里退回来时，先收掉层级设置画布（否则主卡还停在"小预览"状态） */
        try { if (window.HoloCard && window.HoloCard.saveNow) window.HoloCard.saveNow(); } catch (e) {}
        if (window.__holoExitLayer) window.__holoExitLayer();
        const el = holoRootEl(); if (el) el.classList.add('card-only');
        return;
      }
      closeFlashCard();
    };
    const closeFlashCard = () => {
      /* 先把当前卡的最终状态写回它自己的预设（贴纸拖动等操作不触发自动落盘），再退出 */
      try { if (mainCardId.value != null && window.HoloCard && window.HoloCard.saveNow) window.HoloCard.saveNow(); } catch (e) {}
      flashCardMode.value = false; mainCardId.value = null; holoEditing.value = false;
      document.body.classList.remove('holo-wide');
      const el = holoRootEl(); if (el) el.classList.remove('card-only');
      nextTick(renderMinis);   // 回到列表立刻按刚改过的状态重铺迷你卡
    };
    // 切走模块页收起闪卡；进整机预设页把引擎拉起来（迷你卡也靠它渲染）
    watch(activePage, (v) => {
      if (v !== 'presets') { creatingPresetId.value = null; closeFlashCard(); return; }
      nextTick(() => { ensureHolo(); renderMinis(); });
    });
    // 预设数据任何变动（含引擎 onSave 写回 p.card）都节流刷新迷你卡
    watch(pcPresets, () => { nextTick(renderMinis); }, { deep: true });
    // 预设名就地重命名
    const presetRenamingId = ref(null);
    const presetRenameVal = ref('');
    const startPresetRename = (p) => { if (!p) return; presetRenamingId.value = p.id; presetRenameVal.value = p.name || ''; };
    const commitPresetRename = () => {
      const id = presetRenamingId.value;
      if (id == null) return;
      const p = pcPresets.value.find(x => x.id === id);
      const v = String(presetRenameVal.value || '').trim();
      if (p && v) { p.name = v; syncCardText(p); savePcPresets(); }
      presetRenamingId.value = null;
    };
    const cancelPresetRename = () => { presetRenamingId.value = null; };
    // 编辑弹窗（型号 + 价格均由商家自行填写）
    const presetEditVisible = ref(false);
    const presetEditDraft = ref({ id:'', name:'', groups: [DEFAULT_GROUP], parts: emptyPresetParts() });
    const presetEditGroupMenu = ref(false);
    const toggleEditGroup = (g) => {
      const arr = presetEditDraft.value.groups;
      const i = arr.indexOf(g);
      if (i >= 0) { if (arr.length > 1) arr.splice(i, 1); }   // 不能把最后一个也取消
      else arr.push(g);
    };
    const openPresetEdit = (p) => {
      if (!p) return;
      presetEditDraft.value = { id:p.id, name:p.name || '', groups: normalizeGroups(p),
        parts: normalizePresetParts(p.parts).map(r => ({ ...r })) };
      presetEditGroupMenu.value = false;
      presetEditVisible.value = true;
    };
    const savePresetEdit = () => {
      const d = presetEditDraft.value;
      if (!d) return;
      const p = pcPresets.value.find(x => x.id === d.id);
      if (!p) return;
      const nm = String(d.name || '').trim();
      if (nm) p.name = nm;
      p.groups = normalizeGroups({ groups: d.groups });   // 归属分组（可多个，改名即移动分组）
      delete p.group;
      p.parts = normalizePresetParts(d.parts);
      syncCardText(p);
      savePcPresets();
      presetEditVisible.value = false;
      ElementPlus.ElMessage.success('已保存');
    };
    /* ---------------- 新建预设：只填名称 + 分组 → 确定后直接进闪卡设置 ----------------
       流程：新增预设 → 填名称、选/建分组 → 确定（预设先建好）→ 直接打开该卡闪卡设置
       → 右上角「保存」完成创建，「取消」把这次新建的预设整个撤掉。 */
    const presetCreateVisible = ref(false);
    const presetCreateDraft = ref({ name: '', groups: [DEFAULT_GROUP] });
    const presetCreateNewGroup = ref(false);        // 「＋」展开新建分组输入框
    const presetCreateNewGroupVal = ref('');
    const presetCreateGroupMenu = ref(false);       // 分组勾选面板
    /* 勾选/取消分组：至少保留一个，不允许空选 */
    const toggleCreateGroup = (g) => {
      const arr = presetCreateDraft.value.groups;
      const i = arr.indexOf(g);
      if (i >= 0) { if (arr.length > 1) arr.splice(i, 1); }
      else arr.push(g);
    };
    const creatingPresetId = ref(null);             // 正在"创建中"的预设 id（决定顶部显示取消/保存）
    const openCreatePreset = () => {
      const g = (presetLayout.value === 'grid' && openedGroupData.value) ? openedGroupData.value.name : DEFAULT_GROUP;
      presetCreateDraft.value = { name: presetDefaultName(pcPresets.value.length + 1), groups: [g] };
      presetCreateNewGroup.value = false; presetCreateNewGroupVal.value = '';
      presetCreateGroupMenu.value = false;
      presetCreateVisible.value = true;
    };
    const addCreateGroup = () => {
      const n = String(presetCreateNewGroupVal.value || '').trim();
      if (!n) return;                     // 空内容：确定按钮本来就是禁用的，回车也不处理
      if (!presetExtraGroups.value.includes(n)) { presetExtraGroups.value.push(n); savePresetExtraGroups(); }
      if (!presetCreateDraft.value.groups.includes(n)) presetCreateDraft.value.groups.push(n);  // 建好即勾选上
      presetCreateNewGroup.value = false; presetCreateNewGroupVal.value = '';
    };
    const confirmCreatePreset = () => {
      const name = String(presetCreateDraft.value.name || '').trim() || presetDefaultName(pcPresets.value.length + 1);
      const groups = normalizeGroups({ groups: presetCreateDraft.value.groups });
      groups.forEach((g) => {
        if (!groupOptions.value.includes(g)) { presetExtraGroups.value.push(g); savePresetExtraGroups(); }
      });
      const n = pcPresets.value.length + 1;
      const p = { id:'p-' + Date.now(), name, order:n, groups, parts:[] };
      pcPresets.value.push(p);
      seedAllCards();                 // 新预设发一张自己的闪卡
      savePcPresets();
      presetCreateVisible.value = false;
      if (presetStyle.value === 'poster') { openPoster(p); return; }   // 海报风格：建完直接进海报设置
      creatingPresetId.value = p.id;
      openMainCard(p);                // 直接进入这张卡
      nextTick(openHoloEdit);         // 并展开右侧闪卡设置
    };
    /* 「保存」= 创建完成（退出创建态，停在它所属分组里） */
    const saveCreatedPreset = () => {
      const p = pcPresets.value.find((x) => x.id === creatingPresetId.value);
      closeFlashCard();               // 内部会把当前卡状态写回该预设
      creatingPresetId.value = null;
      if (p) { openedGroup.value = normalizeGroups(p)[0]; setPresetLayout('grid'); }
      nextTick(renderMinis);
      ElementPlus.ElMessage.success('预设已创建');
    };
    /* 「取消」= 撤销这次新建：把刚建的预设整条删掉，回到原列表 */
    const cancelCreatePreset = () => {
      const id = creatingPresetId.value;
      closeFlashCard();
      creatingPresetId.value = null;
      const i = pcPresets.value.findIndex((x) => x.id === id);
      if (i >= 0) { pcPresets.value.splice(i, 1); savePcPresets(); }
      nextTick(renderMinis);
    };
    /* 删除：同一预设可能在多个分组里。
       - 在多个分组里 → 只在当前分组"移除"，预设本身保留；
       - 仅存于当前分组 → 整条删除，提示文案不同。 */
    const removePreset = (p, groupName) => {
      if (!p) return;
      const groups = normalizeGroups(p);
      const g = String(groupName || '').trim();
      const onlyHere = !g || groups.length === 1;
      if (!onlyHere && groups.includes(g)) {
        ElementPlus.ElMessageBox.confirm(
          '确定要将「' + (p.name || '该预设') + '」从当前分组「' + g + '」内删除吗？<br>它还会保留在其它分组里。',
          '从分组内删除',
          { type:'warning', lockScroll:false, confirmButtonText:'删除', cancelButtonText:'取消', dangerouslyUseHTMLString:true }
        ).then(() => {
          p.groups = normalizeGroups(p).filter((x) => x !== g);
          savePcPresets();
          ElementPlus.ElMessage.success('已从「' + g + '」移除');
        }).catch(() => {});
        return;
      }
      const safeName = String(p.name || '该预设').replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
      ElementPlus.ElMessageBox.confirm(
        /* 仅存于当前分组 = 会真的删掉，用红色文字提示，起警示作用 */
        '<span style="color:#f56c6c">「' + safeName + '」仅存于当前分组内，删除后即消失。</span>',
        '删除整机预设',
        { type:'warning', lockScroll:false, confirmButtonText:'删除', cancelButtonText:'取消', dangerouslyUseHTMLString:true }
      ).then(() => {
        const i = pcPresets.value.findIndex(x => x.id === p.id);
        if (i >= 0) { pcPresets.value.splice(i, 1); savePcPresets(); ElementPlus.ElMessage.success('已删除'); }
      }).catch(() => {});
    };

    /* ============================================================
     * 整机预设 · 平面海报（宣传主图 / 配置明细图）
     * 设计原则（与用户确认）：
     *   1. 版式/配色/字号全部锁死，用户只改文字 + 换主机图
     *   2. 文案分两层：店铺级（所有预设共用）+ 本套专属
     *   3. 型号/价格从预设已有的 9 个位置自动带入 —— 不填也能出图
     *   4. 与立体闪卡并列：同一个列表换一种渲染方式，闪卡那条路完全不受影响
     * ============================================================ */
    const POSTER_STYLE_KEY = 'diy_preset_style';
    const POSTER_SHOP_KEY  = 'diy_poster_shop';
    const presetStyle = ref(localStorage.getItem(POSTER_STYLE_KEY) === 'poster' ? 'poster' : 'holo');
    const presetStyleMenuOpen = ref(false);
    const POSTER_STYLES = [
      { key:'holo',   label:'立体闪卡',  tip:'3D 立体卡 · 可自由调样式' },
      { key:'poster', label:'平面海报',  tip:'固定版式 · 只改文字就出图' }
    ];
    const pickPresetStyle = (s) => {
      presetStyle.value = s === 'poster' ? 'poster' : 'holo';
      presetStyleMenuOpen.value = false;
      try { localStorage.setItem(POSTER_STYLE_KEY, presetStyle.value); } catch (e) {}
      if (presetStyle.value === 'poster') nextTick(() => { pcPresets.value.forEach(p => { const id = normalizePoster(p).imgId; if (id) ensurePosterImg(id); }); });
      else nextTick(renderMinis);
    };
    // 点卡片：立体闪卡 → 放大主卡；平面海报 → 进海报设置
    const onPresetCardClick = (p) => {
      if (presetStyle.value === 'poster') openPoster(p);
      else openMainCard(p);
    };

    /* ---------- 店铺级文案（所有预设共用，改一次全生效） ---------- */
    const POSTER_SHOP_DEFAULTS = {
      brandName:'KKK 装机', brandSub:'官方旗舰店', serviceTop:'顺丰包邮 · 三年质保',
      auth1:'品牌授权 · 官方认证品质', auth2:'免费装系统 · 整机三年质保',
      stripLeft:'双11 官方补贴 · 领券立减 500 起', stripRight:'破价冲！',
      foot1:'顺丰包邮', foot2:'7 天无理由', foot3:'365 天上门服务',
      dF1:'365 天上门服务', dF2:'三年质保', dF3:'顺丰发货'
    };
    const POSTER_SHOP_FIELDS = [
      ['brandName','品牌名称'], ['brandSub','品牌副标题'], ['serviceTop','顶部服务标签'],
      ['auth1','权益①'], ['auth2','权益②'],
      ['stripLeft','促销条左侧'], ['stripRight','促销条右侧'],
      ['foot1','底栏①'], ['foot2','底栏②'], ['foot3','底栏③'],
      ['dF1','明细页·服务①'], ['dF2','明细页·服务②'], ['dF3','明细页·服务③']
    ];
    const loadPosterShop = () => {
      let o = {};
      try {
        const raw = localStorage.getItem(POSTER_SHOP_KEY);
        if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') o = v; }
      } catch (e) {}
      return Object.assign({}, POSTER_SHOP_DEFAULTS, o);
    };
    const posterShop = reactive(loadPosterShop());
    let posterShopTimer = null;
    const savePosterShop = () => { try { localStorage.setItem(POSTER_SHOP_KEY, JSON.stringify(posterShop)); } catch (e) {} };

    /* ---------- 每套预设的海报数据 ---------- */
    const POSTER_THEMES = [
      { key:'red',  label:'红橙促销' },
      { key:'blue', label:'浅蓝机甲' },
      { key:'gold', label:'黑金定制' }
    ];
    const POSTER_PROMO_FIELDS = ['promoTag','title1','title2','subDesc','pricePrefix','priceSuffix','pillCpu','pillGpu','pillRam'];
    const POSTER_DETAIL_FIELDS = ['cfgName','cfgSub','dCpu','dCool','dMb','dGpu','dRam','dDisk','dCase','dPsu','dOther'];
    // 表单字段表（界面按这个顺序铺输入框，加字段只改这里）
    const POSTER_PROMO_FORM = [
      ['promoTag','爆款标签'], ['pricePrefix','价格前缀'], ['priceSuffix','价格后缀'],
      ['title1','主标题①'], ['title2','主标题②'], ['subDesc','卖点副标题'],
      ['pillCpu','药丸 · CPU'], ['pillGpu','药丸 · 显卡'], ['pillRam','药丸 · 内存/硬盘']
    ];
    const POSTER_DETAIL_FORM = [
      ['cfgName','配置名称'], ['cfgSub','配置副标题'],
      ['dCpu','CPU'], ['dCool','散热'], ['dMb','主板'], ['dGpu','显卡'],
      ['dRam','内存'], ['dDisk','硬盘'], ['dCase','机箱'], ['dPsu','电源'], ['dOther','其他']
    ];
    const emptyPoster = () => ({
      theme:'red', imgId:null,
      promo: {
        promoTag:'爆款推荐 · 已售 10000+', title1:'2K 光追', title2:'高帧电竞主机',
        subDesc:'侧透 · 水冷 · 神光同步', pricePrefix:'券后到手价', priceSuffix:'起',
        pillCpu:'', pillGpu:'', pillRam:''
      },
      detail: { cfgName:'', cfgSub:'', dCpu:'', dCool:'', dMb:'', dGpu:'', dRam:'', dDisk:'', dCase:'', dPsu:'', dOther:'' }
    });
    // 老存档没有 poster 字段：读的时候补一份，不写盘（真正改了才落盘）
    const POSTER_BLANK = emptyPoster();     // 只读用的默认值（渲染期不写数据）
    const normalizePoster = (p) => {
      if (!p) return emptyPoster();
      if (!p.poster || typeof p.poster !== 'object') p.poster = emptyPoster();
      const d = emptyPoster();
      if (!p.poster.promo || typeof p.poster.promo !== 'object') p.poster.promo = d.promo;
      if (!p.poster.detail || typeof p.poster.detail !== 'object') p.poster.detail = d.detail;
      if (!p.poster.theme) p.poster.theme = 'red';
      return p.poster;
    };
    // 从型号名里抠容量：32G(16G*2) → 32G；1TB PCIe4.0 → 1T（用于「32G + 1T」这种药丸）
    const posterCapOf = (s) => {
      const m = String(s || '').match(/(\d+)\s*(TB|GB|G|T)(?![A-Za-z])/i);
      if (!m) return '';
      return m[1] + (/t/i.test(m[2]) ? 'T' : 'G');
    };
    /* 自动带入：预设里 9 个位置的型号名 + 合计价 */
    const posterAutoOf = (p) => {
      const parts = normalizePresetParts(p && p.parts);
      const nm = (k) => { const r = parts.find(x => x.cat === k); return (r && r.name) || ''; };
      const total = presetTotal(p);
      const pillRam = [posterCapOf(nm('ram')), posterCapOf(nm('ssd'))].filter(Boolean).join(' + ');
      return {
        pillCpu: nm('cpu'), pillGpu: nm('gpu'), pillRam,
        priceNum: total ? Number(total).toLocaleString('en-US') : '0',
        cfgName: (p && p.name) || '',
        cfgSub: [nm('cpu'), nm('gpu')].filter(Boolean).join('  |  '),
        dCpu: nm('cpu'), dCool: nm('cooler'), dMb: nm('mb'), dGpu: nm('gpu'),
        dRam: nm('ram'), dDisk: nm('ssd'), dCase: nm('case'), dPsu: nm('psu'), dOther: nm('fan')
      };
    };
    /* 最终显示用文案：本套手填 > 自动带入 > 空
       注意：这里只读不写（渲染期间不能改数据，否则会触发重复渲染） */
    const posterTextOf = (p) => {
      const auto = posterAutoOf(p);
      const po = (p && p.poster && typeof p.poster === 'object') ? p.poster : {};
      const pr = (po.promo && typeof po.promo === 'object') ? po.promo : {};
      const de = (po.detail && typeof po.detail === 'object') ? po.detail : {};
      const t = {};
      POSTER_PROMO_FIELDS.forEach((k) => {
        const v = String(pr[k] || '').trim();
        t[k] = v || auto[k] || (POSTER_BLANK.promo[k] || '');
      });
      POSTER_DETAIL_FIELDS.forEach((k) => {
        const v = String(de[k] || '').trim();
        t[k] = v || auto[k] || '';
      });
      Object.keys(POSTER_SHOP_DEFAULTS).forEach((k) => {
        t[k] = String(posterShop[k] || '').trim() || POSTER_SHOP_DEFAULTS[k];
      });
      t.brandMark = String(t.brandName || 'D').trim().charAt(0).toUpperCase() || 'D';
      return t;
    };

    /* ---------- 主机抠图：存 IndexedDB 图片表，按 id 缓存成 objectURL ---------- */
    const posterImgCache = reactive({});
    const posterImgPending = {};
    const ensurePosterImg = (id) => {
      if (!id || posterImgCache[id] || posterImgPending[id]) return;
      posterImgPending[id] = true;
      Promise.resolve()
        .then(() => (window.diyBaseDB ? window.diyBaseDB.getImagesByIds([id]) : null))
        .then((recs) => {
          if (recs && recs[0] && recs[0].blob) posterImgCache[id] = URL.createObjectURL(recs[0].blob);
        })
        .catch(() => {})
        .then(() => { delete posterImgPending[id]; });
    };
    const posterImgUrlOf = (p) => {
      const id = p && p.poster && p.poster.imgId;
      if (!id) return '';
      if (!posterImgCache[id]) ensurePosterImg(id);
      return posterImgCache[id] || '';
    };
    const posterThemeOf = (p) => (p && p.poster && p.poster.theme) || 'red';

    // 平面海报下一步就展示全部预设（不再先看分组文件夹），符合"切过去就直接看海报"的习惯
    const presetViewLayout = computed(() => (presetStyle.value === 'poster' ? 'stack' : presetLayout.value));

    /* ---------- 海报视图开关 ---------- */
    const posterMode = ref(false);    const posterTab = ref('promo');          // promo | detail
    const posterId = ref(null);
    const posterCurrent = computed(() => pcPresets.value.find(p => p.id === posterId.value) || null);
    const posterText = computed(() => (posterCurrent.value ? posterTextOf(posterCurrent.value) : {}));
    const posterAuto = computed(() => (posterCurrent.value ? posterAutoOf(posterCurrent.value) : {}));
    const posterImgUrl = computed(() => (posterCurrent.value ? posterImgUrlOf(posterCurrent.value) : ''));
    const posterTheme = computed(() => (posterCurrent.value ? posterThemeOf(posterCurrent.value) : 'red'));
    const posterThemeLabel = computed(() => {
      const t = POSTER_THEMES.find(x => x.key === posterTheme.value);
      return t ? t.label : '';
    });
    const posterMiniScale = 0.198;            // 210 卡片内 198px 见方的缩略图
    const posterStageScale = ref(0.62);       // 编辑区预览缩放（按窗口调整）
    const openPoster = (p) => {
      if (!p) return;
      normalizePoster(p);
      posterId.value = p.id;
      posterTab.value = 'promo';
      posterMode.value = true;
      if (p.poster.imgId) ensurePosterImg(p.poster.imgId);
    };
    const closePoster = () => { flushPosterSave(); posterMode.value = false; posterId.value = null; };
    /* 边打字边存会太频繁（localStorage 本来就不宽裕），统一节流 400ms 落盘 */
    let posterSaveTimer = null;
    const savePosterSoon = () => {
      clearTimeout(posterSaveTimer);
      posterSaveTimer = setTimeout(() => { savePcPresets(); }, 400);
    };
    const flushPosterSave = () => { clearTimeout(posterSaveTimer); posterSaveTimer = null; savePcPresets(); };
    const pickPosterTheme = (k) => {
      const p = posterCurrent.value; if (!p) return;
      normalizePoster(p).theme = k;
      savePosterSoon();
    };
    const posterField = (group, key) => {
      const p = posterCurrent.value; if (!p) return '';
      const po = normalizePoster(p);
      return (po[group] && po[group][key]) || '';
    };
    const setPosterField = (group, key, val) => {
      const p = posterCurrent.value; if (!p) return;
      const po = normalizePoster(p);
      po[group][key] = String(val == null ? '' : val);
      savePosterSoon();
    };
    const posterShopField = (key) => posterShop[key] || '';
    const setPosterShopField = (key, val) => {
      posterShop[key] = String(val == null ? '' : val);
      clearTimeout(posterShopTimer);
      posterShopTimer = setTimeout(savePosterShop, 400);
    };

    /* ---------- 主机图上传（压缩到 ≤900px 存 IndexedDB） ---------- */
    const posterImgInput = ref(null);
    const triggerPosterImgPick = () => { if (posterImgInput.value) posterImgInput.value.click(); };
    const shrinkImage = (file, max) => new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const w0 = img.naturalWidth || img.width;
          const h0 = img.naturalHeight || img.height;
          const k = Math.min(1, max / Math.max(w0, h0));
          const w = Math.max(1, Math.round(w0 * k));
          const h = Math.max(1, Math.round(h0 * k));
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          cv.toBlob((b) => { URL.revokeObjectURL(url); b ? resolve({ blob:b, w, h }) : reject(new Error('压缩失败')); }, 'image/webp', 0.92);
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('图片读取失败')); };
      img.src = url;
    });
    const onPosterImgChange = async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      const p = posterCurrent.value;
      if (!f || !p) return;
      if (!window.diyBaseDB) { ElementPlus.ElMessage.warning('基础库未就绪，无法保存图片'); return; }
      try {
        const shot = await shrinkImage(f, 900);
        const rec = await window.diyBaseDB.putImage(shot);
        normalizePoster(p).imgId = rec.id;
        posterImgCache[rec.id] = URL.createObjectURL(shot.blob);
        savePcPresets();
        ElementPlus.ElMessage.success('主机图已更新');
      } catch (err) {
        ElementPlus.ElMessage.error('图片处理失败：' + (err && err.message || err));
      }
    };
    const clearPosterImg = () => {
      const p = posterCurrent.value; if (!p) return;
      normalizePoster(p).imgId = null;
      savePcPresets();
    };

    /* ---------- 导出 PNG（截图固定 1000×1000 → 2 倍 = 2000×2000） ---------- */
    const posterStageEl = ref(null);
    const capturePoster = async () => {
      const wrap = posterStageEl.value;
      if (!wrap || !window.html2canvas) return null;
      const root = wrap.querySelector('.ps-root');
      if (!root) return null;
      // 不在原位截图：克隆一份 1:1 的画布放到屏幕外再拍。
      // 这样既不会因为预览缩放导致糊图，也不会闪一下或撑破布局。
      const clone = root.cloneNode(true);
      clone.style.position = 'fixed';
      clone.style.left = '-20000px';
      clone.style.top = '0';
      clone.style.transform = 'none';
      document.body.appendChild(clone);
      await new Promise(r => setTimeout(r, 120));
      try {
        return await window.html2canvas(clone, {
          scale: 2, width: 1000, height: 1000, backgroundColor: null, useCORS: true, logging: false
        });
      } finally {
        clone.remove();
      }
    };
    const saveCanvasPng = (canvas, name) => {
      const a = document.createElement('a');
      a.download = name;
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
    };
    const exportPoster = async (which) => {
      const p = posterCurrent.value;
      if (!p) return;
      if (!window.html2canvas) { ElementPlus.ElMessage.warning('缺少截图组件，无法导出图片'); return; }
      const base = String(p.name || '整机预设').replace(/[\\/:*?"<>|\s]+/g, '_');
      const shots = which === 'all' ? ['promo','detail'] : [which === 'detail' ? 'detail' : 'promo'];
      for (const m of shots) {
        posterTab.value = m;
        await nextTick();
        await new Promise(r => setTimeout(r, 260));
        const cv = await capturePoster();
        if (cv) saveCanvasPng(cv, base + (m === 'promo' ? '_宣传主图' : '_配置明细') + '.png');
        await new Promise(r => setTimeout(r, 260));
      }
      ElementPlus.ElMessage.success(shots.length > 1 ? '两张图已导出（如同时弹保存框，第二张会自动存进 data/downloads）' : '图片已导出');
    };

    /* ============================================================
     * 知识引导（只读知识库）
     * · 内容：data/knowledge-data.js（由 docx 自动生成），三层：分类 → 区块 → 小节
     * · 交互：分类卡进入篇 → 目录跳转 + 滚动高亮；顶部搜索跨全部篇
     * · 纯只读，不写 localStorage
     * ============================================================ */
    const kbCats = (window.DIY_KNOWLEDGE && window.DIY_KNOWLEDGE.cats) || [];
    /* 配图与正文分开存放（data/kb-figs.js），按「分类 key#章节号」挂载；
       正文由 docx 重新生成时不会覆盖配图，配图缺失也只是不渲染，不影响阅读 */
    const kbFigMap = window.KB_FIGS || {};
    const kbFigOf = (catKey, key) => kbFigMap[catKey + '#' + key] || null;
    const kbKeyword = ref('');
    const kbCatKey = ref('');
    const kbActiveSec = ref('');
    const kbFlashSec = ref('');
    const kbCat = computed(() => kbCats.find(c => c.key === kbCatKey.value) || null);

    // 阅读页目录：把扁平的小节整理成「部分 → 章 → 小节」两级
    // 原始标题里「一、二、三」是章，「2.1」这类是章下的小节；这里统一成 01 / 02 编号
    const kbOutline = computed(() => {
      const cat = kbCat.value;
      if (!cat) return [];
      let chapterNo = 0;
      const SUB_RE = /^(\d+)\s*[.．]\s*(\d+)\s*/;
      return (cat.blocks || []).map((b, bi) => {
        const chapters = [];
        for (const s of (b.sections || [])) {
          const raw = String(s.title || '').trim();
          if (SUB_RE.test(raw)) {
            const m = raw.match(SUB_RE);
            const label = m[1] + '.' + m[2];
            const item = { ...s, label, title: raw.slice(m[0].length), fig: kbFigOf(cat.key, label) };
            if (chapters.length) {
              chapters[chapters.length - 1].subs.push(item);
            } else {
              chapterNo++;
              const num = String(chapterNo).padStart(2, '0');
              chapters.push({ ...item, num, fig: kbFigOf(cat.key, num), subs: [] });
            }
          } else {
            chapterNo++;
            const num = String(chapterNo).padStart(2, '0');
            chapters.push({
              ...s,
              num,
              fig: kbFigOf(cat.key, num),
              title: raw.replace(/^[一二三四五六七八九十百]+\s*[、.．]\s*/, ''),
              subs: []
            });
          }
        }
        return {
          ...b,
          part: '第 ' + (bi + 1) + ' 部分',
          title: String(b.name || '').replace(/^第[一二三四五六七八九十]+区块\s*·?\s*/, ''),
          chapters
        };
      });
    });

    // 按章阅读：先把两部分里的章压平，进入某章后只渲染该章
    const kbFlatChapters = computed(() => {
      const out = [];
      for (const b of (kbOutline.value || [])) {
        for (const ch of b.chapters) out.push({ ...ch, part: b.part, partTitle: b.title });
      }
      return out;
    });
    const kbChapterIdx = ref(-1);
    const kbChapter = computed(() => (kbChapterIdx.value >= 0 ? (kbFlatChapters.value[kbChapterIdx.value] || null) : null));
    const kbPrevChapter = computed(() => (kbChapterIdx.value > 0 ? kbFlatChapters.value[kbChapterIdx.value - 1] : null));
    const kbNextChapter = computed(() => {
      const i = kbChapterIdx.value;
      return i >= 0 && i < kbFlatChapters.value.length - 1 ? kbFlatChapters.value[i + 1] : null;
    });

    // 分类卡图标（线性 SVG，颜色由样式控制）
    const KB_ICONS = {
      cpu: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="8" y="8" width="16" height="16" rx="2"/><rect x="13" y="13" width="6" height="6" rx="1"/><path d="M11 3v5M16 3v5M21 3v5M11 24v5M16 24v5M21 24v5M3 11h5M3 16h5M3 21h5M24 11h5M24 16h5M24 21h5"/></svg>',
      gpu: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="8" width="26" height="16" rx="2"/><circle cx="11" cy="16" r="3.5"/><path d="M18 14h7M18 18h7M7 24v4M14 24v4M21 24v4"/></svg>',
      mb: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="24" height="22" rx="2"/><rect x="8" y="9" width="8" height="8" rx="1"/><path d="M20 9h4v4M20 16h4v4M20 23h4M8 21h8"/></svg>',
      ram: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="11" width="26" height="10" rx="1.5"/><path d="M7 11V6M11 11V6M15 11V6M19 11V6M23 11V6M25 16h4"/></svg>',
      ssd: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="4" width="20" height="24" rx="2"/><path d="M10 11h12M10 16h12M10 21h7"/><path d="M20 21h2"/></svg>',
      psu: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="26" height="16" rx="2"/><path d="M17 11l-5 6h4l-1 4 6-7h-4l1-3z"/></svg>',
      cooler: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="3"/><path d="M16 13c0-6 4-7 8-4M19 16c6 0 7 4 4 8M16 19c0 6-4 7-8 4M13 16c-6 0-7-4-4-8"/></svg>',
      case: '<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="3" width="20" height="26" rx="2"/><circle cx="16" cy="9" r="3"/><path d="M10 18h12M10 22h12M10 26h5"/></svg>'
    };
    const kbIcon = (key) => KB_ICONS[key] || KB_ICONS.cpu;

    const kbPageTop = () => {
      const el = document.querySelector('.kb-page');
      return el ? el.getBoundingClientRect().top + window.scrollY - 12 : 0;
    };
    const kbScrollTo = (top, smooth) => {
      window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
    };
    // 打开某一篇：先进入章节目录
    const openKbCat = (catKey) => {
      kbKeyword.value = '';
      kbCatKey.value = catKey;
      kbChapterIdx.value = -1;
      kbActiveSec.value = '';
      nextTick(() => kbScrollTo(kbPageTop(), false));
    };
    const kbBackToHome = () => {
      kbCatKey.value = '';
      kbChapterIdx.value = -1;
      kbActiveSec.value = '';
      kbKeyword.value = '';
      nextTick(() => kbScrollTo(kbPageTop(), false));
    };
    const kbBackToChapters = () => {
      kbChapterIdx.value = -1;
      kbActiveSec.value = '';
      nextTick(() => kbScrollTo(kbPageTop(), false));
    };
    // 进入某一章（按扁平索引），只渲染这一章
    const kbOpenChapter = (i) => {
      const chs = kbFlatChapters.value;
      if (i < 0 || i >= chs.length) return;
      kbChapterIdx.value = i;
      kbActiveSec.value = chs[i].id;
      nextTick(() => kbScrollTo(kbPageTop(), false));
    };
    const kbGoChapter = (ch) => {
      const i = kbFlatChapters.value.findIndex(c => c.id === ch.id);
      if (i >= 0) kbOpenChapter(i);
    };
    // 滚动时让左侧目录跟随高亮（整页滚动，不嵌套）
    let kbScrollTicking = false;
    const onKbScroll = () => {
      if (activePage.value !== 'kb' || !kbCatKey.value || kbKeyword.value.trim()) return;
      if (kbScrollTicking) return;
      kbScrollTicking = true;
      requestAnimationFrame(() => {
        kbScrollTicking = false;
        const secs = document.querySelectorAll('.kb-section');
        let cur = '';
        secs.forEach((el) => { if (el.getBoundingClientRect().top <= 150) cur = el.id.replace('kb-sec-', ''); });
        if (cur && cur !== kbActiveSec.value) kbActiveSec.value = cur;
      });
    };
    window.addEventListener('scroll', onKbScroll, { passive: true });
    onBeforeUnmount(() => window.removeEventListener('scroll', onKbScroll));

    // 搜索：命中标题 → 正文 → 提示条 → 表格单元格；返回关键词前后片段（模板分三段渲染，避免整段 v-html）
    // 宽松匹配：查询字符间允许夹空格/连字符，让「lga1700」也能命中「LGA 1700」
    const kbHit = (text, q) => {
      const s = String(text || '');
      if (!s || !q) return null;
      const direct = s.toLowerCase().indexOf(q);
      if (direct >= 0) return { idx: direct, len: q.length };
      const parts = q.split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      try {
        const re = new RegExp(parts.join('[\\s\\-]*'), 'i');
        const m = re.exec(s);
        if (m) return { idx: m.index, len: m[0].length };
      } catch (e) {}
      return null;
    };
    const kbSnippet = (text, q) => {
      const s = String(text || '');
      const hit = kbHit(s, q);
      if (!hit) return null;
      const start = Math.max(0, hit.idx - 26);
      const end = Math.min(s.length, hit.idx + hit.len + 42);
      return {
        before: (start > 0 ? '…' : '') + s.slice(start, hit.idx),
        hit: s.slice(hit.idx, hit.idx + hit.len),
        after: s.slice(hit.idx + hit.len, end) + (end < s.length ? '…' : '')
      };
    };
    const kbResults = computed(() => {
      const q = kbKeyword.value.trim().toLowerCase();
      if (!q) return [];
      const out = [];
      for (const c of kbCats) {
        for (const b of c.blocks) {
          for (const s of b.sections) {
            let snip = null;
            if (kbHit(s.title, q)) {
              snip = kbSnippet(s.title, q) || { before: '', hit: s.title, after: '' };
            } else {
              for (const p of (s.paras || [])) { snip = kbSnippet(p, q); if (snip) break; }
              if (!snip && s.tip) snip = kbSnippet(s.tip, q);
              if (!snip) {
                for (const t of (s.tables || [])) {
                  const cells = (t.head || []).concat(...(t.rows || []));
                  for (const cell of cells) { snip = kbSnippet(cell, q); if (snip) break; }
                  if (snip) break;
                }
              }
            }
            if (snip) out.push({ catKey: c.key, catName: c.name, secId: s.id, secTitle: s.title, ...snip });
          }
        }
      }
      return out.slice(0, 40);
    });
    const kbOpenResult = (r) => {
      kbKeyword.value = '';
      kbCatKey.value = r.catKey;
      const i = kbFlatChapters.value.findIndex(ch => ch.id === r.secId || (ch.subs || []).some(s => s.id === r.secId));
      kbChapterIdx.value = i;
      kbActiveSec.value = r.secId;
      kbFlashSec.value = r.secId;
      nextTick(() => {
        const el = document.getElementById('kb-sec-' + r.secId);
        if (el) kbScrollTo(el.getBoundingClientRect().top + window.scrollY - 96, true);
        else kbScrollTo(kbPageTop(), false);
        setTimeout(() => { if (kbFlashSec.value === r.secId) kbFlashSec.value = ''; }, 2400);
      });
    };

    return {
      activePage, activeCategory, categories, currentCategoryLabel,
      bareMode, toggleBare, detailShow, SPECS_LABELS,
      // CPU
      ALL, brands, form, input, parts, cpuDetail,
      isUltra, hasGen,
      availableSeries, availableGen, suffixOptions,
      canInput, filteredList,
      onBrandChange, onSeriesChange, onGenChange, toggleSuffix,
      addPart, removePart, toggleOfflinePart,
      detailDialog, showDetail,
      editDialog, editIsUltra, editHasGen, editSeriesList, editGenList, editSuffixOptions,
      beforeCloseEditCpu, beforeCloseEditGpu, beforeCloseEditMb, beforeCloseEditRam,
      beforeCloseEditSsd, beforeCloseEditPsu, beforeCloseEditCooler, beforeCloseEditFan,
      beforeCloseEditCase, beforeCloseEditAcc,
      onEditBrandChange, onEditSeriesChange, onEditGenChange, editPart, saveEdit,
      // 显卡
      GPU_BRANDS, gpuBrands, gpuForm, gpuInput, gpuParts, gpuDetail, gpuVramOptions, gpuPowerOptions,
      gpuAvailableSeries, gpuAvailableModels, gpuCanInput, gpuFilteredList,
      onGpuBrandChange, onGpuSeriesChange, onGpuModelChange, toggleGpuVram, toggleGpuPower,
      addGpuPart, removeGpuPart, toggleOfflineGpuPart, showGpuDetail,
      gpuEditDialog, gpuEditSeriesList, gpuEditModelList,
      onGpuEditBrandChange, onGpuEditSeriesChange, toggleGpuEditVram, toggleGpuEditPower,
      editGpuPart, saveGpuEdit,
      // 主板
      MB_PLATFORMS, mbPlatforms, mbForm, mbInput, mbParts, mbDetail, mbSizeOptions, mbMemTypeOptions, mbRamOptions, mbPowerLevels,
      mbAvailableSockets, mbAvailableChipsets, mbCanInput, mbFilteredList,
      onMbPlatformChange, onMbSocketChange, onMbChipsetChange, toggleMbSize, toggleMbMemType, toggleMbRam, toggleMbPower,
      addMbPart, removeMbPart, toggleOfflineMbPart, showMbDetail,
      mbEditDialog, mbEditSocketList, mbEditChipsetList,
      onMbEditPlatformChange, onMbEditSocketChange,
      toggleMbEditSize, toggleMbEditMemType, toggleMbEditRam, toggleMbEditPower,
      editMbPart, saveMbEdit,
      // 内存
      RAM_DDR, ramDdrList, ramForm, ramInput, ramParts, ramDetail, ramVendorOptions, ramCapacityOptions,
      ramAvailableSpeeds, ramAvailableCls, ramCanInput, ramFilteredList,
      onRamDdrChange, onRamSpeedChange, onRamClChange, toggleRamVendor, toggleRamCapacity,
      addRamPart, removeRamPart, toggleOfflineRamPart, showRamDetail,
      ramEditDialog, ramEditSpeedList, ramEditClList,
      onRamEditDdrChange, onRamEditSpeedChange, toggleRamEditVendor, toggleRamEditCapacity,
      editRamPart, saveRamEdit,
      // 硬盘
      SSD_TYPES, SSD_MODELS, M2_PROTOCOLS, NVME_GENS,
      ssdCapacityOptions, ssdVendorOptions, hddRpmOptions, hddCapacityOptions, hddVendorOptions,
      ssdForm, ssdInput, ssdParts, ssdDetail, ssdCanShowAttr, ssdCanInput, ssdFilteredList,
      onSsdTypeChange, onSsdModelChange, onSsdProtocolChange, onSsdGenChange,
      toggleSsdRpm, toggleSsdCapacity, toggleSsdVendor,
      addSsdPart, removeSsdPart, toggleOfflineSsdPart, showSsdDetail,
      ssdEditDialog, ssdEditCanShowAttr,
      onSsdEditTypeChange, onSsdEditModelChange, onSsdEditProtocolChange,
      toggleSsdEditRpm, toggleSsdEditCapacity, toggleSsdEditVendor, editSsdPart, saveSsdEdit,
      // 电源
      psuWattOptions, psuSizeOptions, psuVgaPowerOptions, psuEfficiencyOptions, psuCableOptions,
      psuForm, psuInput, psuParts, psuDetail, psuCanInput, psuFilteredList,
      togglePsuWatt, togglePsuSize, togglePsuEfficiency, togglePsuCable,
      addPsuPart, removePsuPart, toggleOfflinePsuPart, showPsuDetail,
      psuEditDialog,
      togglePsuEditWatt, togglePsuEditSize, togglePsuEditEfficiency, togglePsuEditCable,
      editPsuPart, savePsuEdit,
      // 散热器
      COOLER_TYPES, AIR_SUB_TYPES, TOWER_SUB_TYPES, WATER_TYPES, coolerSocketOptions,
      coolerForm, coolerInput, coolerParts, coolerDetail, coolerCanInput, coolerFilteredList,
      onCoolerTypeChange, onCoolerSubChange, onCoolerTowerChange, onCoolerWaterTypeChange, addCoolerPart, removeCoolerPart, toggleOfflineCoolerPart, showCoolerDetail,
      coolerEditDialog, onCoolerEditTypeChange, onCoolerEditSubChange, editCoolerPart, saveCoolerEdit,
      // 风扇
      fanSizeOptions, fanThicknessOptions, fanLightOptions,
      fanForm, fanInput, fanParts, fanDetail, fanCanInput, fanFilteredList,
      toggleFanSize, toggleFanThickness, toggleFanLight,
      addFanPart, removeFanPart, toggleOfflineFanPart, showFanDetail,
      fanEditDialog, toggleFanEditSize, toggleFanEditThickness, toggleFanEditLight, editFanPart, saveFanEdit,
      // 机箱
      caseShapeOptions, caseBoardOptions, casePcieOptions, caseRadOptions, casePsuSizeOptions,
      caseForm, caseInput, caseParts, caseDetail, caseCanInput, caseFilteredList,
      toggleCaseShape, toggleCaseBoard, toggleCasePcie, toggleCasePsuSize,
      addCasePart, removeCasePart, toggleOfflineCasePart, showCaseDetail,
      caseEditDialog, toggleCaseEditShape, toggleCaseEditBoard, toggleCaseEditPcie, toggleCaseEditPsuSize, editCasePart, saveCaseEdit,
      // 配件（杂项）
      accInput, accParts, accCanInput, accFilteredList,
      // 配件入库分页
      inputPageSize, inputCurrentPage, goPageInput, jumpInputPage, goLibPageInput, jumpLibPage,
      pagedFilteredList, pagedGpuFilteredList, pagedMbFilteredList, pagedRamFilteredList,
      pagedSsdFilteredList, pagedPsuFilteredList, pagedCoolerFilteredList, pagedFanFilteredList,
      pagedCaseFilteredList, pagedAccFilteredList,
      addAccPart, removeAccPart, toggleOfflineAccPart, showAccDetail,
      accEditDialog, editAccPart, saveAccEdit,
      // 配件库
      libActive, libKeyword, libFilterCollapsed, libFilterBare, libFilterIncomplete, libCatList,
      libCurrentLabel,
      libList, libStats, libPagedList, libTotalPages, libCurrentPage, libPageSize,
      libFormCpu, libGpuForm, libMbForm, libRamForm, libSsdForm, libPsuForm, libCoolerForm, libFanForm, libCaseForm,
      libAvailableSeries, libAvailableGen, libHasGen, libSuffixOptions, libGpuAvailableSeries, libGpuAvailableModels,
      libMbAvailableSockets, libMbAvailableChipsets, libRamAvailableSpeeds, libRamAvailableCls, libToggle, libToggleSuffix,
      switchLibCategory, libExport, libExportDropdownRef, libExportDdVisible, libExportTarget,
      libExportConfirmVisible, onLibExportMenu, onLibExportConfirm,
      libImportFileInput, libTriggerImport, impChoiceVisible, impPickFile, impDownload, onLibImportChange,
      impProgressVisible, impProgress, impProgressText,
      impResultVisible, impResultRows, catLabelOfImp, impEditRow, impRemoveRow, impConfirmImport, impCancelResult,
      impErrorVisible, impErrors, impCloseError, impDownloadErrors,
      showLibDetail, removeLibPart, editLibPart, toggleOfflineLibPart,
      // 型号图片（详情只预览；上传/删除在编辑弹窗与配件入库）
      onDetailClosed, catKeyOfPart,
      // 基础参数库（第一层）
      baseDBReady, baseDBStats, baseDBTotal, refreshBaseDBStats,
      // 表单校对（第二层商家报价）
      quoteBatches, merchantQuotes,
      verifyActiveBatchId, verifyCatFilter, verifyStatusFilter, verifyKeyword, verifyRenamingId, verifyRenameVal,
      verifyActiveBatch, verifyVisibleRows, verifyPagedRows, verifyCurrentPage, batchStats, catLabelOf, statusChipOf, getSelectedScore,
      verifyFileInput, verifyImportDlg, verifyImportProgress, verifyDropActive, verifyGuideVisible, triggerVerifyUpload, confirmVerifyGuide, downloadVerifyTemplate, onVerifyFileChange, onVerifyDrop, onVerifyDropEvent, confirmVerifyImport,
      selectVerifyCandidate, skipVerifyRow, revertVerifyRow, restoreMerchantOriginal, restoreMerchantFieldOriginal, refreshRowMatch, editVerifyCell, setVerifyCat,
      verifyRowOptions, onVerifyRowFilterChange,
      confirmReadyToQuotes, confirmSingleReadyToQuotes, savePending, openVerifyBatch, closeVerifyBatch, reopenVerifyBatch, renameVerifyBatch, onVerifyRenameBlur, deleteVerifyBatch,
      quotesViewOpen, toggleQuotesView, deleteMerchantQuote, toggleQuoteStatus, clearAllMerchantQuotes,
      quoteSelection, quoteBatchMode, toggleQuoteSelect, isQuoteSelected, enterBatchMode, exitBatchMode, quoteRowClassName, onQuoteCellClick, quoteAllSelected, toggleQuoteSelectAll,
      batchQuoteStatus, batchDeleteQuotes,
      quoteCatFilter, quoteStatusFilter, quoteSourceFilter, quoteKeyword, quoteSort, filteredMerchantQuotes, quoteSourceOptions, quoteCatStats,
      quotePageSize, quoteCurrentPage, quoteTotalPages, pagedMerchantQuotes, goQuotePageInput, jumpQuotePage,
      baseLibPartExists, isQuoteBaseLost,
      quoteEditDlg, openQuoteEdit, onQuoteEditCatChange, onQuoteEditModelChange, selectQuoteEditBase, saveQuoteEdit, restoreQuoteEditField, quoteEditOptions,
      showQuoteLibDetail,
      quickAddDlg, openQuickAdd, confirmQuickAdd,
      // 页面2级联重置函数（复用页面1 form 状态）
      onLibCpuBrandChange, onLibCpuSeriesChange, onLibCpuGenChange,
      onLibGpuBrandChange, onLibGpuSeriesChange, onLibGpuModelChange,
      onLibMbPlatformChange, onLibMbSocketChange, onLibMbChipsetChange,
      onLibRamDdrChange, onLibRamSpeedChange, onLibRamClChange,
      onLibSsdTypeChange, onLibSsdModelChange, onLibSsdProtocolChange,
      libSsdCanShowAttr,
      onLibCoolerTypeChange, onLibCoolerSubChange,
      // DIY选配
      diySlots, diyCustomSlots, diyBuild, diyStats, diySearch,
      diyDisplayRows, diyRowOrder, diyFormatEnabled, diyDragKey, diyDragOverKey, diyDragPos,
      onDiyRowPointerDown, restoreDiyRowOrder,
      DIY_CELLS, diySelectedIdx, diyEditing, diyWorkstationEl,
      getDiyCellInputEl, isDiyCellSelected, isDiyCellEditing,
      selectDiyCell, enterDiyEditing, exitDiyEditing,
      onDiyCellMouseDown, onDiyTableMouseDown, onDiyCellEnter, guardDiyFocus,
      onDiyWorkstationKeydown, navigateDiyCell, onDiyOutsideMouseDown,
      highlightKeyword, fetchDiySuggestions, onDiySelect, onDiyInput, onDiyClear, onDiyNameBlur,
      onDiyQtyInput, onDiyQtyBlur, onDiyPriceInput, onDiyPriceBlur, onDiyPriceFocus, diyPriceDisabled, diyQtyDisplay, formatPriceDisplay, formatPriceNum, onDiyEnter, onDiyAutocompleteKeydown, saveDiyBuild,
      onDiyCustomLabelInput, onDiyCustomSelect, onDiyCustomInput, onDiyCustomClear, onDiyCustomNameBlur,
      ensureCustomSlot, clearDiyBuild,
      // 工作台标题
      diyTitle, titleEditing, titleInputEl, titleDraft, startTitleEdit, commitTitleEdit, cancelTitleEdit, fitTitleInput,
      subtotalLabelTextarea, fitSubtotalLabel,
      // 小计杂项设置
      diyMisc, diyMiscEnabled, diyAuxExternal, diyTimeEnabled, diyTimeMode, nowText, diyMiscVisible, diyMiscResult, diyFloorZero, toggleDiyFloorZero,
      // 区域剥离（直播弹窗）
      detachItems, detachState, toggleDetach,
      openDiyMisc, cancelDiyMisc, saveDiyMisc, toggleDiyMisc, addDiyMisc, removeDiyMisc,
      // 导出配置
      diyExportVisible, onDiyExport, diyExportExcel, diyExportJpg,
      // 硬件兼容性校验
      compatResult, runCompatCheck, compatEnabled, onCompatToggle,
      // 型号详情卡片
      diyDetailEnabled, diyDetailRow,
      // 悬浮卡片显示开关（DIY设置）
      diyCompatVisible, diyDetailVisible,
      // DIY 逐格文本颜色
      diyColorMap, diyBrushColor, diyPaintActive, diyColorAny, diyColorHistory,
      diyBgColorMap, diyBgColorAny, diyPaintTarget, pickDiyPaintTarget, diyBgColorOf,
      diyBgColorHistory, diyActiveHistory,
      pickDiyBrushColor, exitDiyPaint, paintDiyCell, clearDiyTextColors, clearDiyBgColors,
      diySelColor, diySelColorAny, pickDiySelColor,
      diyEyeOk, pickDiyScreenColor,
      DIY_COLOR_PRESETS, diyColorOf, diyNameColorOf,
      // DIY 逐格字号
      diyFontMap, diyFontAny, diyFontActive, diyBrushFont, DIY_FONT_PRESETS,
      pickDiyBrushFont, exitDiyFont, diyFontCustom, applyDiyFontCustom, diyFontOf, diyMiniFontOf, clearDiyFonts,
      // 颜色/字号 各自收纳折叠区
      diyColorOpen, toggleDiyColorOpen, diyFontOpen, toggleDiyFontOpen,
      backupDialogVisible, backupExportSel, backupImportSel, backupFileInput,
      openBackupDialog, exportBackup, pickBackupFile, onBackupFileChange,
      // 整机配置预设（展示用）
      pcPresets, PRESET_CATS, presetCatLabel, presetTotal,
      presetRenamingId, presetRenameVal, startPresetRename, commitPresetRename, cancelPresetRename,
      presetEditVisible, presetEditDraft, openPresetEdit, savePresetEdit, removePreset,
      presetEditGroupMenu, toggleEditGroup,
      /* 新建预设（名称 + 分组 → 直接进闪卡设置） */
      presetCreateVisible, presetCreateDraft, presetCreateNewGroup, presetCreateNewGroupVal,
      openCreatePreset, addCreateGroup, confirmCreatePreset,
      presetCreateGroupMenu, toggleCreateGroup,
      creatingPresetId, saveCreatedPreset, cancelCreatePreset, groupOptions,
      flashCardMode, openMainCard, setMiniEl, closeFlashCard, holoEditing, holoBack,
      // 平面海报（整机预设的第二条风格线，与闪卡并列、互不影响）
      presetStyle, presetStyleMenuOpen, POSTER_STYLES, pickPresetStyle, onPresetCardClick, presetViewLayout,
      posterMode, posterTab, posterId, posterCurrent, posterText, posterAuto, posterImgUrl, posterTheme, posterThemeLabel,
      posterShop, POSTER_SHOP_FIELDS, posterShopField, setPosterShopField,
      POSTER_PROMO_FORM, POSTER_DETAIL_FORM,
      POSTER_THEMES, pickPosterTheme, posterStageScale, posterMiniScale, posterStageEl,
      posterTextOf, posterThemeOf, posterImgUrlOf, posterField, setPosterField,
      openPoster, closePoster, exportPoster,
      posterImgInput, triggerPosterImgPick, onPosterImgChange, clearPosterImg,
      presetLayout, setPresetLayout, presetLayoutMenuOpen, pickPresetLayout,
      presetGroups, openedGroup, openedGroupData, openGroup, closeGroup,
      // 知识引导
      kbCats, kbKeyword, kbCat, kbCatKey, kbOutline, kbFlatChapters, kbResults, kbActiveSec, kbFlashSec,
      kbChapter, kbChapterIdx, kbPrevChapter, kbNextChapter,
      kbIcon, openKbCat, kbBackToHome, kbBackToChapters, kbGoChapter, kbOpenChapter, kbOpenResult
    };
  }
});

/* ============================================================
 * PartImageEditor — 型号图片编辑器
 * 三处共用：编辑弹窗（可传删）、配件入库（可传删）、详情弹窗（只预览）
 * props：
 *   owner    绑定对象，图片 id 存放在 owner.imgIds 数组
 *   catKey   硬件分类（仅用于语义，可空）
 *   readonly true 时只展示，不显示上传/删除
 * 图片本体存 IndexedDB 的 images 表（db.js），型号对象只留 id，避开 localStorage 5MB 上限
 * ============================================================ */
const PartImageEditor = {
  name: 'PartImageEditor',
  props: {
    owner: { type: Object, default: null },
    catKey: { type: String, default: '' },
    readonly: { type: Boolean, default: false },
    maxThumbs: { type: Number, default: 0 }   // >0 时最多显示这么多张缩略图，其余用 +n 角标提示
  },
  setup(props) {
    const urls = ref([]);
    const ids = ref([]);
    const uploading = ref(false);
    const fileEl = ref(null);
    const dragOver = ref(false);      // 拖拽悬停高亮
    const viewerOpen = ref(false);    // 大图查看层
    const viewerIndex = ref(0);
    const scale = ref(1);             // 大图缩放
    const tx = ref(0);                // 拖动位移 X
    const ty = ref(0);                // 拖动位移 Y
    const dragging = ref(false);
    const confirming = ref(false);    // 删除确认（浮在大图之上，不关闭查看层）
    const IMG_MAX_EDGE = 1600;
    const IMG_QUALITY = 0.86;
    let token = 0;

    const revoke = () => {
      urls.value.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
      urls.value = [];
    };

    // 缩略图上限（0 = 不限）：超出部分收进 +n 角标，点角标可在大图里继续翻看
    const shownUrls = computed(() => {
      const n = Number(props.maxThumbs) || 0;
      return n > 0 ? urls.value.slice(0, n) : urls.value;
    });
    const moreCount = computed(() => {
      const n = Number(props.maxThumbs) || 0;
      return n > 0 && urls.value.length > n ? urls.value.length - n : 0;
    });

    const reload = async () => {
      const list = (props.owner && Array.isArray(props.owner.imgIds)) ? props.owner.imgIds.slice() : [];
      ids.value = list;
      revoke();
      if (!list.length) return;
      if (!window.diyBaseDB || typeof window.diyBaseDB.getImagesByIds !== 'function') return;
      const my = ++token;
      try {
        const recs = await window.diyBaseDB.getImagesByIds(list);
        if (my !== token) return;
        const map = new Map((recs || []).map(r => [r.id, r]));
        urls.value = list.map(id => map.get(id)).filter(Boolean).map(r => URL.createObjectURL(r.blob));
      } catch (e) { console.warn('[图片] 读取失败:', e); }
    };

    // 只监听 id 串，避免整表深比较拖慢列表
    watch(
      () => (props.owner && Array.isArray(props.owner.imgIds)) ? props.owner.imgIds.join(',') : '',
      reload,
      { immediate: true }
    );

    // 统一压缩：长边 1600px、WebP，体积可控
    const compress = (file) => new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const w0 = img.naturalWidth, h0 = img.naturalHeight;
        const scale = Math.min(1, IMG_MAX_EDGE / Math.max(w0, h0));
        const w = Math.max(1, Math.round(w0 * scale));
        const h = Math.max(1, Math.round(h0 * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => blob ? resolve({ blob, w, h }) : reject(new Error('图片转换失败')),
          'image/webp', IMG_QUALITY
        );
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('图片读取失败')); };
      img.src = url;
    });

    const pick = () => { if (fileEl.value) fileEl.value.click(); };

    // 统一处理「选择文件」与「拖入文件」
    const handleFiles = async (list) => {
      const files = Array.from(list || []);
      if (!props.owner || !files.length) return;
      if (!window.diyBaseDB || typeof window.diyBaseDB.putImage !== 'function') {
        ElementPlus.ElMessage.error('本机图片存储不可用');
        return;
      }
      uploading.value = true;
      if (!Array.isArray(props.owner.imgIds)) props.owner.imgIds = [];
      let ok = 0;
      for (const f of files) {
        if (!/^image\//.test(f.type)) continue;
        try {
          const { blob, w, h } = await compress(f);
          const rec = await window.diyBaseDB.putImage({ blob, w, h });
          props.owner.imgIds.push(rec.id);
          ok++;
        } catch (err) { console.warn('[图片] 导入失败:', f.name, err); }
      }
      uploading.value = false;
      if (ok) { await reload(); ElementPlus.ElMessage.success(`已添加 ${ok} 张图片`); }
      else ElementPlus.ElMessage.error('没有可用的图片文件');
    };

    const onPick = (e) => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      handleFiles(files);
    };

    const onDrop = (e) => {
      dragOver.value = false;
      if (props.readonly) return;
      const dt = e.dataTransfer;
      // 只接收外部文件；页面内拖动图片（types 里没有 Files）直接忽略，避免重复入库
      if (!dt || !Array.from(dt.types || []).includes('Files')) return;
      handleFiles(dt.files);
    };
    const onDragOver = (e) => {
      if (props.readonly) return;
      const dt = e.dataTransfer;
      if (!dt || !Array.from(dt.types || []).includes('Files')) return;
      e.preventDefault();
      dragOver.value = true;
    };
    const onDragLeave = () => { dragOver.value = false; };

    /* ---------- 大图查看：滚轮缩放 + 左键拖动，删除入口固定在底部中间 ---------- */
    const resetView = () => { scale.value = 1; tx.value = 0; ty.value = 0; };

    const openViewer = (i) => {
      if (!urls.value.length) return;
      viewerIndex.value = i;
      resetView();
      confirming.value = false;
      viewerOpen.value = true;
    };
    const closeViewer = () => {
      stopDrag();
      confirming.value = false;
      viewerOpen.value = false;
    };
    const stepViewer = (d) => {
      const n = urls.value.length;
      if (!n) return;
      viewerIndex.value = (viewerIndex.value + d + n) % n;
      resetView();
    };
    // 顶部缩略图条：点哪张就跳到哪张
    const jumpViewer = (i) => {
      if (i < 0 || i >= urls.value.length) return;
      viewerIndex.value = i;
      resetView();
    };
    const stripEl = ref(null);
    watch(viewerIndex, () => {
      nextTick(() => {
        const el = stripEl.value && stripEl.value.querySelector('.pie-strip-thumb.is-active');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'center' });
      });
    });

    // 滚轮缩放：1x ~ 6x，回到 1x 时同时复位位移
    const onWheel = (e) => {
      const next = scale.value * (e.deltaY < 0 ? 1.12 : 1 / 1.12);
      scale.value = Math.min(6, Math.max(1, Number(next.toFixed(3))));
      if (scale.value === 1) { tx.value = 0; ty.value = 0; }
    };

    const onWinMove = (e) => {
      if (!dragging.value || !dragStart) return;
      tx.value = e.clientX - dragStart.x;
      ty.value = e.clientY - dragStart.y;
    };
    const onWinUp = () => { stopDrag(); };
    let dragStart = null;

    function stopDrag() {
      dragging.value = false;
      dragStart = null;
      window.removeEventListener('mousemove', onWinMove);
      window.removeEventListener('mouseup', onWinUp);
    }

    const startDrag = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      dragging.value = true;
      dragStart = { x: e.clientX - tx.value, y: e.clientY - ty.value };
      window.addEventListener('mousemove', onWinMove);
      window.addEventListener('mouseup', onWinUp);
    };

    // 点「删除这张」：先原地浮出确认条，图片保持原样
    const askRemove = () => { if (ids.value.length) confirming.value = true; };
    const cancelRemove = () => { confirming.value = false; };

    const removeCurrent = async () => {
      const id = ids.value[viewerIndex.value];
      if (!props.owner || !id) { confirming.value = false; return; }
      confirming.value = false;
      try { await window.diyBaseDB.deleteImage(id); } catch (e) { console.warn(e); }
      props.owner.imgIds = (props.owner.imgIds || []).filter(x => x !== id);
      await reload();
      resetView();
      if (!urls.value.length) {
        closeViewer();
      } else {
        viewerIndex.value = Math.min(viewerIndex.value, urls.value.length - 1);
      }
      ElementPlus.ElMessage.success('已删除该图片');
    };

    onBeforeUnmount(() => { stopDrag(); revoke(); });

    return {
      urls, ids, uploading, fileEl, dragOver, viewerOpen, viewerIndex,
      scale, tx, ty, dragging, confirming,
      shownUrls, moreCount, stripEl,
      pick, onPick, onDrop, onDragOver, onDragLeave,
      openViewer, closeViewer, stepViewer, jumpViewer, onWheel, startDrag,
      askRemove, cancelRemove, removeCurrent
    };
  },
  template: `
    <div class="pie" :class="{ 'pie-dragover': dragOver }"
         @dragover="onDragOver" @dragleave="onDragLeave" @drop.prevent="onDrop">
      <div class="pie-head">
        <span class="pie-title">产品图片<i v-if="ids.length">（{{ ids.length }}）</i></span>
        <button v-if="!readonly" type="button" class="pie-btn" :disabled="uploading" @click="pick">
          {{ uploading ? '处理中…' : '上传图片' }}
        </button>
        <input ref="fileEl" type="file" accept="image/*" multiple class="pie-file" @change="onPick" />
      </div>
      <div class="pie-grid" v-if="shownUrls.length" @dragstart.prevent>
        <div class="pie-item" v-for="(u, i) in shownUrls" :key="u" @click="openViewer(i)">
          <img :src="u" alt="产品图片" draggable="false" />
        </div>
        <div v-if="moreCount" class="pie-item pie-more" @click="openViewer(maxThumbs)">
          +{{ moreCount }}
        </div>
      </div>
      <div class="pie-empty" v-else>{{ readonly ? '暂无产品图片' : '还没有图片，点右上角「上传图片」，或把图片直接拖到这里' }}</div>
      <div class="pie-tip" v-if="!readonly">图片会复制一份存进本机基础库（与型号信息同一个数据库），不依赖原文件</div>

      <teleport to="body">
        <div class="pie-viewer" v-if="viewerOpen" @mousedown.self="closeViewer"
             @wheel.prevent="onWheel"
             @dragover.prevent.stop @drop.prevent.stop>
          <!-- 顶部居中缩略图条：全部图片一览，当前张高亮，点任意一张直接跳过去 -->
          <div class="pie-strip" ref="stripEl" v-if="urls.length > 1">
            <button type="button" class="pie-strip-thumb" v-for="(u, i) in urls" :key="u"
                    :class="{ 'is-active': i === viewerIndex }" @click.stop="jumpViewer(i)">
              <img :src="u" alt="缩略图" draggable="false" />
            </button>
          </div>
          <button type="button" class="pie-viewer-nav prev" v-if="urls.length > 1" @click.stop="stepViewer(-1)" aria-label="上一张">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <img class="pie-viewer-img" :class="{ dragging: dragging }" :src="urls[viewerIndex]" alt="产品图片"
               :style="{ transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')' }"
               @mousedown="startDrag" />
          <button type="button" class="pie-viewer-nav next" v-if="urls.length > 1" @click.stop="stepViewer(1)" aria-label="下一张">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <button v-if="!readonly" type="button" class="pie-viewer-del" @click.stop="askRemove">删除这张</button>
          <div class="pie-viewer-hint" v-if="!confirming">滚轮缩放 · 按住左键拖动</div>

          <!-- 删除确认：浮在大图上层，图片原地不动 -->
          <div class="pie-confirm" v-if="confirming" @click.self="cancelRemove" @wheel.stop.prevent>
            <div class="pie-confirm-box">
              <div class="pie-confirm-title">删除图片</div>
              <div class="pie-confirm-text">删除后不可恢复，确定删除这张图片吗？</div>
              <div class="pie-confirm-actions">
                <button type="button" class="pie-confirm-cancel" @click.stop="cancelRemove">取消</button>
                <button type="button" class="pie-confirm-ok" @click.stop="removeCurrent">删除</button>
              </div>
            </div>
          </div>
        </div>
      </teleport>
    </div>
  `
};

/* ============================================================
 * PosterCanvas — 整机宣传图 / 配置明细图 画布
 * 版式固定 1000×1000，只按传入的文案与配色渲染；列表缩略图与编辑预览共用同一个组件。
 * ============================================================ */
const PosterCanvas = {
  props: {
    text: { type: Object, default: () => ({}) },
    theme: { type: String, default: 'red' },
    mode: { type: String, default: 'promo' },
    scale: { type: Number, default: 1 },
    imgUrl: { type: String, default: '' }
  },
  computed: {
    wrapStyle() { return { width: (1000 * this.scale) + 'px', height: (1000 * this.scale) + 'px' }; },
    rootStyle() { return { transform: 'scale(' + this.scale + ')' }; },
    rows() {
      const t = this.text || {};
      return [
        { k:'CPU',  v:t.dCpu },
        { k:'散热', v:t.dCool },
        { k:'主板', v:t.dMb },
        { k:'显卡', v:t.dGpu },
        { k:'内存', v:t.dRam },
        { k:'硬盘', v:t.dDisk },
        { k:'机箱', v:t.dCase },
        { k:'电源', v:t.dPsu },
        { k:'其他', v:t.dOther }
      ];
    }
  },
  template: `
    <div class="ps-wrap" :style="wrapStyle">
      <!-- ================= 促销主图 ================= -->
      <div v-if="mode!=='detail'" class="ps-root ps-main" :class="'ps-'+theme" :style="rootStyle">
        <div class="ps-topbar">
          <div class="ps-brand">
            <div class="ps-mark">{{ text.brandMark }}</div>
            <div class="ps-brand-txt"><strong>{{ text.brandName }}</strong><small>{{ text.brandSub }}</small></div>
          </div>
          <div class="ps-service">{{ text.serviceTop }}</div>
        </div>
        <div class="ps-tag">{{ text.promoTag }}</div>
        <div class="ps-pills">
          <div class="ps-pill"><em>CPU</em><b>{{ text.pillCpu }}</b></div>
          <div class="ps-pill"><em>显卡</em><b>{{ text.pillGpu }}</b></div>
          <div class="ps-pill"><em>内存 / 硬盘</em><b>{{ text.pillRam }}</b></div>
        </div>
        <div class="ps-sell">
          <h2><span>{{ text.title1 }}</span><span>{{ text.title2 }}</span></h2>
          <p>{{ text.subDesc }}</p>
        </div>
        <div class="ps-auth"><div>{{ text.auth1 }}</div><div>{{ text.auth2 }}</div></div>
        <div class="ps-product">
          <img v-if="imgUrl" :src="imgUrl" alt="" />
          <div v-else class="ps-product-empty">主机图片位置<br>点右上角「换主机图」上传抠好的整机图</div>
        </div>
        <div class="ps-price">
          <small>{{ text.pricePrefix }}</small>
          <div class="num"><i class="cny">¥</i><i>{{ text.priceNum }}</i><i>{{ text.priceSuffix }}</i></div>
        </div>
        <div class="ps-strip"><span>{{ text.stripLeft }}</span><span class="right">{{ text.stripRight }}</span></div>
        <div class="ps-foot"><span>{{ text.foot1 }}</span><span>{{ text.foot2 }}</span><span>{{ text.foot3 }}</span></div>
      </div>

      <!-- ================= 配置明细图 ================= -->
      <div v-else class="ps-root ps-detail-root" :class="'ps-'+theme" :style="rootStyle">
        <div class="ps-frame">
          <div class="ps-d-head">
            <div>
              <div class="ps-d-name">{{ text.cfgName }}</div>
              <div class="ps-d-sub">{{ text.cfgSub }}</div>
            </div>
            <div class="ps-d-thumb"><img v-if="imgUrl" :src="imgUrl" alt="" /></div>
          </div>
          <div class="ps-d-rows">
            <div class="ps-d-row" v-for="r in rows" :key="r.k" :class="{ 'is-empty': !r.v }">
              <div class="k">{{ r.k }}</div>
              <div class="v">{{ r.v || '—' }}</div>
            </div>
          </div>
          <div class="ps-d-foot"><span>{{ text.dF1 }}</span><span>{{ text.dF2 }}</span><span>{{ text.dF3 }}</span></div>
        </div>
      </div>
    </div>
  `
};

app.use(ElementPlus);
app.component('part-image-editor', PartImageEditor);
app.component('poster-canvas', PosterCanvas);
// 整机预设 · 平面海报（自由设计画布，独立模块 poster.js）
if (window.PosterStudio) app.component('poster-studio', window.PosterStudio);
app.mount('#app');

