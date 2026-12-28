// Universities for the ending's school map: [中文名, English name, other spellings (| separated), lat, lon].
// City-level coordinates are enough here. A school not in this list is placed by any city name found in it (from CITIES);
// a school with no place at all is listed beside the map instead.
import { CITIES } from './cities';

export const SCHOOLS: [string, string, string, number, number][] = [
  // UK
  ['曼彻斯特大学', 'University of Manchester', '曼大|uom|manchester uni', 53.466, -2.234], ['曼彻斯特城市大学', 'Manchester Metropolitan University', '曼城市|mmu|man met', 53.47, -2.24],
  ['索尔福德大学', 'University of Salford', 'salford', 53.486, -2.272], ['利物浦大学', 'University of Liverpool', '利大|liverpool uni', 53.406, -2.966],
  ['利物浦约翰摩尔斯大学', 'Liverpool John Moores University', 'ljmu', 53.4, -2.98], ['利兹大学', 'University of Leeds', 'leeds uni', 53.807, -1.555],
  ['谢菲尔德大学', 'University of Sheffield', '谢大|sheffield uni', 53.381, -1.488], ['伦敦大学学院', 'University College London', 'ucl', 51.525, -0.134],
  ['帝国理工学院', 'Imperial College London', '帝国理工|imperial|icl', 51.499, -0.175], ['伦敦政治经济学院', 'London School of Economics', '伦敦政经|lse', 51.514, -0.117],
  ['伦敦国王学院', "King's College London", '国王学院|kcl|kings college', 51.511, -0.116], ['伦敦大学玛丽女王学院', 'Queen Mary University of London', '玛丽女王|qmul', 51.524, -0.04],
  ['伦敦艺术大学', 'University of the Arts London', 'ual', 51.517, -0.123], ['皇家艺术学院', 'Royal College of Art', 'rca', 51.501, -0.179],
  ['伦敦大学亚非学院', 'SOAS University of London', 'soas', 51.522, -0.129], ['伦敦大学城市学院', 'City, University of London', 'city university', 51.528, -0.102],
  ['伦敦大学金史密斯学院', 'Goldsmiths, University of London', 'goldsmiths', 51.474, -0.035], ['伦敦大学皇家霍洛威学院', 'Royal Holloway, University of London', 'royal holloway|rhul', 51.425, -0.563],
  ['布鲁内尔大学', 'Brunel University London', 'brunel', 51.533, -0.473], ['威斯敏斯特大学', 'University of Westminster', 'westminster', 51.52, -0.143],
  ['牛津大学', 'University of Oxford', '牛津|oxford', 51.754, -1.254], ['牛津布鲁克斯大学', 'Oxford Brookes University', 'oxford brookes', 51.755, -1.224],
  ['剑桥大学', 'University of Cambridge', '剑桥|cambridge', 52.204, 0.114], ['爱丁堡大学', 'University of Edinburgh', '爱大|edinburgh', 55.944, -3.189],
  ['赫瑞瓦特大学', 'Heriot-Watt University', 'heriot watt|hwu', 55.909, -3.32], ['格拉斯哥大学', 'University of Glasgow', '格大|glasgow', 55.872, -4.289],
  ['斯特拉斯克莱德大学', 'University of Strathclyde', 'strathclyde', 55.862, -4.243], ['圣安德鲁斯大学', 'University of St Andrews', '圣安|st andrews', 56.341, -2.793],
  ['阿伯丁大学', 'University of Aberdeen', 'aberdeen', 57.165, -2.1], ['邓迪大学', 'University of Dundee', 'dundee', 56.458, -2.982],
  ['伯明翰大学', 'University of Birmingham', '伯大|birmingham uni|uob', 52.45, -1.93], ['华威大学', 'University of Warwick', '华威|warwick', 52.381, -1.562],
  ['诺丁汉大学', 'University of Nottingham', '诺丁汉|nottingham uni', 52.938, -1.195], ['宁波诺丁汉大学', 'University of Nottingham Ningbo China', '宁诺|unnc', 29.8, 121.56],
  ['布里斯托大学', 'University of Bristol', '布大|bristol uni', 51.458, -2.603], ['巴斯大学', 'University of Bath', '巴斯|bath uni', 51.38, -2.328],
  ['埃克塞特大学', 'University of Exeter', 'exeter', 50.736, -3.534], ['南安普顿大学', 'University of Southampton', '南安|southampton', 50.935, -1.396],
  ['杜伦大学', 'Durham University', '杜伦|durham', 54.767, -1.572], ['纽卡斯尔大学', 'Newcastle University', '纽卡|newcastle uni', 54.979, -1.615],
  ['约克大学', 'University of York', 'york uni', 53.946, -1.052], ['兰卡斯特大学', 'Lancaster University', '兰卡|lancaster', 54.01, -2.786],
  ['拉夫堡大学', 'Loughborough University', '拉夫堡|loughborough|lboro', 52.765, -1.229], ['莱斯特大学', 'University of Leicester', 'leicester', 52.621, -1.124],
  ['卡迪夫大学', 'Cardiff University', '卡迪夫|cardiff', 51.488, -3.179], ['斯旺西大学', 'Swansea University', 'swansea', 51.61, -3.98],
  ['女王大学', "Queen's University Belfast", 'qub|belfast', 54.584, -5.934], ['萨里大学', 'University of Surrey', '萨里|surrey', 51.243, -0.59],
  ['苏塞克斯大学', 'University of Sussex', '苏塞克斯|sussex', 50.867, -0.088], ['雷丁大学', 'University of Reading', '雷丁|reading', 51.441, -0.942],
  ['东英吉利大学', 'University of East Anglia', 'uea', 52.621, 1.24], ['肯特大学', 'University of Kent', 'kent', 51.298, 1.07],
  ['克兰菲尔德大学', 'Cranfield University', 'cranfield', 52.074, -0.629], ['考文垂大学', 'Coventry University', 'coventry', 52.406, -1.5],
  ['阿斯顿大学', 'Aston University', 'aston', 52.487, -1.888], ['埃塞克斯大学', 'University of Essex', 'essex', 51.877, 0.947],
  ['都柏林大学圣三一学院', 'Trinity College Dublin', 'tcd|trinity dublin', 53.344, -6.254], ['都柏林大学', 'University College Dublin', 'ucd', 53.307, -6.223],
  // China mainland, HK, Macau, Taiwan
  ['清华大学', 'Tsinghua University', '清华|thu', 40.0, 116.326], ['北京大学', 'Peking University', '北大|pku', 39.993, 116.306],
  ['中国人民大学', 'Renmin University of China', '人大|ruc', 39.97, 116.31], ['北京航空航天大学', 'Beihang University', '北航|buaa', 39.981, 116.347],
  ['北京理工大学', 'Beijing Institute of Technology', '北理|bit', 39.96, 116.31], ['北京师范大学', 'Beijing Normal University', '北师大|bnu', 39.962, 116.366],
  ['北京邮电大学', 'Beijing University of Posts and Telecommunications', '北邮|bupt', 39.961, 116.358], ['中国农业大学', 'China Agricultural University', '中农|cau', 40.002, 116.355],
  ['对外经济贸易大学', 'University of International Business and Economics', '贸大|uibe', 39.98, 116.42], ['北京外国语大学', 'Beijing Foreign Studies University', '北外|bfsu', 39.953, 116.306],
  ['南开大学', 'Nankai University', '南开', 39.103, 117.168], ['天津大学', 'Tianjin University', '天大|tju', 39.108, 117.17],
  ['复旦大学', 'Fudan University', '复旦', 31.299, 121.5], ['上海交通大学', 'Shanghai Jiao Tong University', '上交|交大|sjtu', 31.025, 121.434],
  ['同济大学', 'Tongji University', '同济', 31.283, 121.502], ['华东师范大学', 'East China Normal University', '华东师大|ecnu', 31.227, 121.405],
  ['上海财经大学', 'Shanghai University of Finance and Economics', '上财|sufe', 31.307, 121.498], ['上海纽约大学', 'NYU Shanghai', '上纽大', 31.226, 121.533],
  ['上海外国语大学', 'Shanghai International Studies University', '上外|shisu', 31.27, 121.5], ['上海大学', 'Shanghai University', '上大|shu', 31.318, 121.393],
  ['浙江大学', 'Zhejiang University', '浙大|zju', 30.263, 120.123], ['南京大学', 'Nanjing University', '南大|nju', 32.054, 118.78],
  ['东南大学', 'Southeast University', '东大|seu', 32.057, 118.792], ['中国科学技术大学', 'University of Science and Technology of China', '中科大|ustc', 31.838, 117.264],
  ['西交利物浦大学', "Xi'an Jiaotong-Liverpool University", '西浦|xjtlu', 31.275, 120.738], ['苏州大学', 'Soochow University', '苏大', 31.305, 120.64],
  ['厦门大学', 'Xiamen University', '厦大|xmu', 24.437, 118.098], ['武汉大学', 'Wuhan University', '武大|whu', 30.537, 114.36],
  ['华中科技大学', 'Huazhong University of Science and Technology', '华科|hust', 30.513, 114.413], ['中山大学', 'Sun Yat-sen University', '中大|sysu', 23.097, 113.299],
  ['华南理工大学', 'South China University of Technology', '华工|scut', 23.155, 113.347], ['暨南大学', 'Jinan University', '暨大|jnu', 23.13, 113.35],
  ['深圳大学', 'Shenzhen University', '深大|szu', 22.533, 113.932], ['南方科技大学', 'Southern University of Science and Technology', '南科大|sustech', 22.6, 113.997],
  ['香港中文大学（深圳）', 'CUHK-Shenzhen', '港中深|cuhksz', 22.69, 114.21], ['四川大学', 'Sichuan University', '川大|scu', 30.632, 104.083],
  ['电子科技大学', 'University of Electronic Science and Technology of China', '成电|uestc', 30.75, 103.93], ['西南交通大学', 'Southwest Jiaotong University', '西南交大|swjtu', 30.7, 104.05],
  ['西安交通大学', "Xi'an Jiaotong University", '西交|xjtu', 34.247, 108.983], ['西北工业大学', 'Northwestern Polytechnical University', '西工大|nwpu', 34.245, 108.913],
  ['西安电子科技大学', 'Xidian University', '西电', 34.232, 108.92], ['哈尔滨工业大学', 'Harbin Institute of Technology', '哈工大|hit', 45.746, 126.632],
  ['吉林大学', 'Jilin University', '吉大|jlu', 43.88, 125.3], ['大连理工大学', 'Dalian University of Technology', '大工|dlut', 38.88, 121.53],
  ['东北大学', 'Northeastern University (China)', 'neu china', 41.77, 123.42], ['山东大学', 'Shandong University', '山大|sdu', 36.67, 117.06],
  ['中国海洋大学', 'Ocean University of China', '海大|ouc', 36.07, 120.33], ['重庆大学', 'Chongqing University', '重大|cqu', 29.57, 106.47],
  ['湖南大学', 'Hunan University', '湖大|hnu', 28.18, 112.94], ['中南大学', 'Central South University', '中南|csu', 28.17, 112.93],
  ['兰州大学', 'Lanzhou University', '兰大|lzu', 36.05, 103.86], ['郑州大学', 'Zhengzhou University', '郑大|zzu', 34.82, 113.53],
  ['南昌大学', 'Nanchang University', 'ncu', 28.66, 115.8], ['福州大学', 'Fuzhou University', 'fzu', 26.06, 119.2],
  ['云南大学', 'Yunnan University', '云大', 25.06, 102.7], ['温州肯恩大学', 'Wenzhou-Kean University', '温肯|wku', 27.92, 120.7],
  ['北京师范大学-香港浸会大学联合国际学院', 'BNU-HKBU United International College', 'uic', 22.36, 113.53], ['昆山杜克大学', 'Duke Kunshan University', '昆杜|dku', 31.42, 120.9],
  ['香港大学', 'The University of Hong Kong', '港大|hku', 22.283, 114.137], ['香港中文大学', 'The Chinese University of Hong Kong', '港中文|cuhk', 22.419, 114.207],
  ['香港科技大学', 'Hong Kong University of Science and Technology', '港科大|hkust', 22.336, 114.263], ['香港理工大学', 'The Hong Kong Polytechnic University', '港理工|polyu', 22.304, 114.18],
  ['香港城市大学', 'City University of Hong Kong', '港城大|cityu', 22.337, 114.172], ['香港浸会大学', 'Hong Kong Baptist University', '浸会|hkbu', 22.34, 114.18],
  ['澳门大学', 'University of Macau', '澳大|um macau', 22.13, 113.545], ['台湾大学', 'National Taiwan University', '台大|ntu taiwan', 25.017, 121.54],
  // Asia-Pacific
  ['新加坡国立大学', 'National University of Singapore', '新国大|nus', 1.297, 103.776], ['南洋理工大学', 'Nanyang Technological University', '南洋理工|ntu singapore|ntu', 1.348, 103.683],
  ['东京大学', 'The University of Tokyo', '东大|utokyo|todai', 35.713, 139.762], ['京都大学', 'Kyoto University', '京大', 35.026, 135.781],
  ['早稻田大学', 'Waseda University', '早稻田|waseda', 35.709, 139.719], ['庆应义塾大学', 'Keio University', '庆应|keio', 35.649, 139.743],
  ['大阪大学', 'Osaka University', '阪大', 34.822, 135.524], ['东京工业大学', 'Tokyo Institute of Technology', '东工大|tokyo tech', 35.605, 139.684],
  ['首尔大学', 'Seoul National University', '首尔大|snu', 37.46, 126.95], ['延世大学', 'Yonsei University', 'yonsei', 37.565, 126.938],
  ['高丽大学', 'Korea University', '高丽大', 37.589, 127.032], ['韩国科学技术院', 'KAIST', 'kaist', 36.372, 127.36],
  ['墨尔本大学', 'University of Melbourne', '墨大|unimelb', -37.796, 144.961], ['莫纳什大学', 'Monash University', '莫纳什|monash', -37.911, 145.134],
  ['悉尼大学', 'University of Sydney', '悉大|usyd', -33.888, 151.187], ['新南威尔士大学', 'UNSW Sydney', '新南|unsw', -33.917, 151.231],
  ['澳大利亚国立大学', 'Australian National University', '澳国立|anu', -35.278, 149.12], ['昆士兰大学', 'University of Queensland', '昆大|uq', -27.498, 153.013],
  ['阿德莱德大学', 'University of Adelaide', '阿德莱德|adelaide', -34.919, 138.605], ['西澳大学', 'University of Western Australia', 'uwa', -31.98, 115.818],
  ['麦考瑞大学', 'Macquarie University', 'macquarie', -33.774, 151.113], ['悉尼科技大学', 'University of Technology Sydney', 'uts', -33.884, 151.2],
  ['奥克兰大学', 'University of Auckland', '奥大|auckland', -36.852, 174.769],
  // North America
  ['麻省理工学院', 'MIT', '麻省理工|massachusetts institute of technology', 42.36, -71.094], ['哈佛大学', 'Harvard University', '哈佛|harvard', 42.377, -71.117],
  ['斯坦福大学', 'Stanford University', '斯坦福|stanford', 37.427, -122.17], ['加州大学伯克利分校', 'UC Berkeley', '伯克利|berkeley|ucb', 37.872, -122.259],
  ['加州大学洛杉矶分校', 'UCLA', 'ucla', 34.069, -118.445], ['加州大学圣地亚哥分校', 'UC San Diego', 'ucsd', 32.88, -117.234],
  ['加州理工学院', 'Caltech', '加州理工|california institute of technology', 34.138, -118.125], ['南加州大学', 'University of Southern California', '南加大|usc', 34.022, -118.285],
  ['卡内基梅隆大学', 'Carnegie Mellon University', 'cmu|卡梅', 40.443, -79.943], ['普林斯顿大学', 'Princeton University', '普林斯顿|princeton', 40.343, -74.651],
  ['耶鲁大学', 'Yale University', '耶鲁|yale', 41.316, -72.922], ['哥伦比亚大学', 'Columbia University', '哥大|columbia', 40.808, -73.962],
  ['纽约大学', 'New York University', '纽大|nyu', 40.729, -73.996], ['康奈尔大学', 'Cornell University', '康奈尔|cornell', 42.453, -76.473],
  ['宾夕法尼亚大学', 'University of Pennsylvania', '宾大|upenn', 39.952, -75.193], ['芝加哥大学', 'University of Chicago', '芝大|uchicago', 41.789, -87.6],
  ['西北大学', 'Northwestern University', 'northwestern', 42.056, -87.675], ['约翰斯·霍普金斯大学', 'Johns Hopkins University', '霍普金斯|jhu', 39.329, -76.62],
  ['杜克大学', 'Duke University', '杜克|duke', 36.001, -78.938], ['密歇根大学', 'University of Michigan', '密歇根|umich', 42.278, -83.738],
  ['伊利诺伊大学厄巴纳-香槟分校', 'University of Illinois Urbana-Champaign', 'uiuc', 40.102, -88.227], ['华盛顿大学', 'University of Washington', 'uw|uwashington', 47.655, -122.308],
  ['佐治亚理工学院', 'Georgia Institute of Technology', '佐治亚理工|georgia tech', 33.776, -84.398], ['德克萨斯大学奥斯汀分校', 'University of Texas at Austin', 'ut austin', 30.285, -97.734],
  ['波士顿大学', 'Boston University', 'bu', 42.35, -71.105], ['东北大学（美国）', 'Northeastern University', 'neu', 42.34, -71.089],
  ['普渡大学', 'Purdue University', '普渡|purdue', 40.424, -86.921], ['威斯康星大学麦迪逊分校', 'University of Wisconsin–Madison', 'uw madison', 43.076, -89.412],
  ['多伦多大学', 'University of Toronto', '多大|uoft', 43.663, -79.396], ['不列颠哥伦比亚大学', 'University of British Columbia', 'ubc', 49.261, -123.246],
  ['麦吉尔大学', 'McGill University', '麦吉尔|mcgill', 45.505, -73.577], ['滑铁卢大学', 'University of Waterloo', '滑铁卢|waterloo', 43.47, -80.544],
  ['麦克马斯特大学', 'McMaster University', 'mcmaster', 43.261, -79.919], ['阿尔伯塔大学', 'University of Alberta', 'ualberta', 53.523, -113.526],
  // Europe
  ['苏黎世联邦理工学院', 'ETH Zurich', '苏黎世联邦理工|eth', 47.376, 8.548], ['洛桑联邦理工学院', 'EPFL', '洛桑联邦理工|epfl', 46.519, 6.567],
  ['慕尼黑工业大学', 'Technical University of Munich', '慕工大|tum', 48.149, 11.568], ['亚琛工业大学', 'RWTH Aachen University', '亚琛|rwth', 50.778, 6.078],
  ['柏林工业大学', 'TU Berlin', 'tu berlin', 52.512, 13.327], ['海德堡大学', 'Heidelberg University', '海德堡|heidelberg', 49.41, 8.706],
  ['代尔夫特理工大学', 'Delft University of Technology', '代尔夫特|tu delft', 52.0, 4.373], ['阿姆斯特丹大学', 'University of Amsterdam', 'uva', 52.356, 4.955],
  ['埃因霍温理工大学', 'Eindhoven University of Technology', 'tue', 51.448, 5.49], ['鲁汶大学', 'KU Leuven', '鲁汶|ku leuven', 50.878, 4.7],
  ['巴黎综合理工学院', 'École Polytechnique', 'polytechnique', 48.713, 2.211], ['索邦大学', 'Sorbonne University', '索邦|sorbonne', 48.847, 2.356],
  ['巴黎政治学院', 'Sciences Po', 'sciences po', 48.854, 2.329], ['米兰理工大学', 'Politecnico di Milano', '米兰理工|polimi', 45.478, 9.227],
  ['博科尼大学', 'Bocconi University', 'bocconi', 45.45, 9.189], ['瑞典皇家理工学院', 'KTH Royal Institute of Technology', 'kth', 59.35, 18.07],
  ['丹麦技术大学', 'Technical University of Denmark', 'dtu', 55.786, 12.523], ['哥本哈根大学', 'University of Copenhagen', 'ku copenhagen', 55.68, 12.572],
];

const norm = (s: string) => s.toLowerCase().replace(/[（）()·,.'’\-–]/g, ' ').replace(/\b(the|of|university|uni|at)\b/g, ' ').replace(/大学|学院/g, '').replace(/\s+/g, ' ').trim();

// where a typed school is: { key, label, lat, lon } (label = its Chinese name if known), or null when nothing in it names a place
export function placeSchool(raw: string): { key: string; label: string; lat: number; lon: number } | null {
  const s = String(raw || '').trim(); if (!s) return null; const low = s.toLowerCase(), n = norm(s);
  let best: { k: number; e: typeof SCHOOLS[0] } | null = null;
  for (const e of SCHOOLS) {
    const names = [e[0], e[1], ...e[2].split('|')].filter(Boolean);
    for (const nm of names) { const nl = nm.toLowerCase(); let k = 0;
      if (low === nl || n === norm(nm)) k = 100 + nl.length;
      else if (nl.length >= 4 && low.includes(nl)) k = 50 + nl.length;           // "曼彻斯特大学 University of Manchester" contains "曼彻斯特大学"
      else if (nl.length <= 5 && /^[a-z]+$/.test(nl) && new RegExp('(^|[^a-z])' + nl + '([^a-z]|$)').test(low)) k = 40 + nl.length; // short acronyms as whole words
      if (k && (!best || k > best.k)) best = { k, e }; }
  }
  if (best) return { key: best.e[1], label: (window as any).__EN ? best.e[1] : best.e[0], lat: best.e[3], lon: best.e[4] };
  // otherwise any city named in it ("University of Bristol", "布里斯托大学")
  let city: typeof CITIES[0] | null = null;
  for (const c of CITIES) { const zh = c[0], en = c[1].toLowerCase(); if ((zh.length >= 2 && s.includes(zh)) || (en.length >= 4 && new RegExp('(^|[^a-z])' + en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(low))) { if (!city || (zh + en).length > (city[0] + city[1]).length) city = c; } }
  if (city) return { key: s.toLowerCase(), label: s.replace(/\s+[A-Za-z].*$/, '') || s, lat: city[2], lon: city[3] };
  return null;
}
