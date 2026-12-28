// Shift Schedule Configuration for Chrome Extension
// 排班配置（网页演示版）

// 内嵌配置数据 / Embedded config data
const EMBEDDED_CONFIG = {
  shifts: {
    weekday: [
      { id: 'flex', name: 'Flex Shift', nameCN: '弹性班次', time: [8, 0, 9, 0], color: '#ffd93d' },
      { id: 'normal', name: 'Normal Shift', nameCN: '正常班次', time: [9, 0, 18, 0], color: '#6bcb77' },
      { id: 'afternoon', name: 'Afternoon Shift', nameCN: '下午班次', time: [14, 0, 23, 0], color: '#4d96ff' },
      { id: 'night', name: 'Night Shift', nameCN: '夜班', time: [17, 0, 1, 0], color: '#9b59b6' },
      { id: 'night-oncall', name: 'Night On-call', nameCN: '夜间待命', time: [1, 0, 9, 0], color: '#e74c3c' }
    ],
    weekend: [
      { id: 'afternoon', name: 'Afternoon Shift (Weekend)', nameCN: '下午班次 (周末)', time: [9, 0, 18, 0], color: '#4d96ff' },
      { id: 'weekend-oncall', name: 'Weekend On-call 坐班', nameCN: '周末值班 (坐班)', time: [16, 0, 24, 0], color: '#e74c3c' },
      { id: 'weekend-oncall-phone', name: 'Weekend On-call 电话', nameCN: '周末值班 (电话)', description: '覆盖00:00-09:00电话', time: [0, 0, 9, 0], color: '#ff6b6b' }
    ],
    holiday: [
      { id: 'afternoon', name: 'Afternoon Shift (Holiday)', nameCN: '下午班次 (假日)', time: [9, 0, 18, 0], color: '#4d96ff' },
      { id: 'weekend-oncall', name: 'Holiday On-call 坐班', nameCN: '假日值班 (坐班)', time: [16, 0, 24, 0], color: '#e74c3c' },
      { id: 'weekend-oncall-phone', name: 'Holiday On-call 电话', nameCN: '假日值班 (电话)', description: '覆盖00:00-09:00电话', time: [0, 0, 9, 0], color: '#ff6b6b' }
    ]
  },
  holidays: [
    '2024-01-01',
    '2024-02-10','2024-02-11','2024-02-12','2024-02-13','2024-02-14','2024-02-15','2024-02-16','2024-02-17',
    '2024-04-04','2024-04-05','2024-04-06',
    '2024-05-01','2024-05-02','2024-05-03','2024-05-04','2024-05-05',
    '2024-06-08','2024-06-09','2024-06-10',
    '2024-09-15','2024-09-16','2024-09-17',
    '2024-10-01','2024-10-02','2024-10-03','2024-10-04','2024-10-05','2024-10-06','2024-10-07',
    '2025-01-01',
    '2025-01-28','2025-01-29','2025-01-30','2025-01-31','2025-02-01','2025-02-02','2025-02-03','2025-02-04',
    '2025-04-04','2025-04-05','2025-04-06',
    '2025-05-01','2025-05-02','2025-05-03','2025-05-04','2025-05-05',
    '2025-05-31','2025-06-01','2025-06-02',
    '2025-10-01','2025-10-02','2025-10-03','2025-10-04','2025-10-05','2025-10-06','2025-10-07','2025-10-08',
    '2026-01-01','2026-01-02','2026-01-03',
    '2026-02-17','2026-02-18','2026-02-19','2026-02-20','2026-02-21','2026-02-22','2026-02-23','2026-02-24','2026-02-25',
    '2026-04-05','2026-04-06','2026-04-07',
    '2026-05-01','2026-05-02','2026-05-03',
    '2026-06-19','2026-06-20','2026-06-21',
    '2026-10-01','2026-10-02','2026-10-03','2026-10-04','2026-10-05','2026-10-06','2026-10-07','2026-10-08'
  ],
  makeupWorkdays: [
    '2024-02-04','2024-02-18',
    '2024-04-07',
    '2024-04-28','2024-05-11',
    '2024-09-14',
    '2024-09-29','2024-10-12',
    '2025-01-26','2025-02-08',
    '2025-04-27',
    '2025-09-28','2025-10-11',
    '2026-02-14','2026-02-28',
    '2026-05-09',
    '2026-10-10'
  ]
};

// Mock 工程师数据 / Mock on-duty engineer data
const MOCK_ENGINEERS = {
  flex: [
    { name: '张三', phone: '13800138001', role: 'Primary' },
    { name: '李四', phone: '13800138002', role: 'Secondary' },
  ],
  normal: [
    { name: '张三', phone: '13800138001', role: 'Primary' },
    { name: '李四', phone: '13800138002', role: 'Secondary' },
    { name: '王五', phone: '13800138003', role: 'Backup' },
    { name: '赵六', phone: '13800138004', role: 'Backup' },
  ],
  afternoon: [
    { name: '钱七', phone: '13800138005', role: 'Primary' },
    { name: '孙八', phone: '13800138006', role: 'Secondary' },
    { name: '周九', phone: '13800138007', role: 'Backup' },
    { name: '吴十', phone: '13800138008', role: 'Backup' },
  ],
  night: [
    { name: '郑一', phone: '13800138009', role: 'Primary' },
    { name: '冯二', phone: '13800138010', role: 'Secondary' },
  ],
  'night-oncall': [
    { name: '郑一', phone: '13800138009', role: 'Primary' },
    { name: '冯二', phone: '13800138010', role: 'Secondary' },
  ],
  'weekend-oncall': [
    { name: '陈三', phone: '13800138011', role: 'Primary' },
    { name: '褚四', phone: '13800138012', role: 'Secondary' },
  ],
  'weekend-oncall-phone': [
    { name: '陈三', phone: '13800138011', role: 'Primary' },
    { name: '褚四', phone: '13800138012', role: 'Secondary' },
  ]
};

// 班次配置存储 / Shift config storage
let SHIFTS_CONFIG = { weekday: [], weekend: [], holiday: [] };
let PUBLIC_HOLIDAYS = [];
let MAKEUP_WORKDAYS = [];
let configLoaded = false;

// 加载配置 / Load config (static — uses embedded data)
function loadConfig() {
  return new Promise(resolve => {
    const config = EMBEDDED_CONFIG;
    ['weekday', 'weekend', 'holiday'].forEach(dayType => {
      SHIFTS_CONFIG[dayType] = (config.shifts[dayType] || []).map((shift, index) => ({
        id: shift.id,
        name: shift.name,
        nameCN: shift.nameCN,
        time: shift.time,
        color: shift.color,
        description: shift.description || '',
        ring: index,
        personnel: shift.personnel || []
      }));
    });
    PUBLIC_HOLIDAYS = config.holidays || [];
    MAKEUP_WORKDAYS = config.makeupWorkdays || [];
    configLoaded = true;
    resolve(true);
  });
}

// ---- 工具函数 / Utility functions ---- //

function getDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isPublicHoliday(date) {
  return PUBLIC_HOLIDAYS.includes(getDateString(date));
}

function isMakeupWorkday(date) {
  return MAKEUP_WORKDAYS.includes(getDateString(date));
}

function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function getDayType(date, overrides = {}) {
  if (overrides.holiday) return 'holiday';
  if (overrides.workday) return 'weekday';
  if (isMakeupWorkday(date)) return 'weekday';
  if (isPublicHoliday(date)) return 'holiday';
  if (isWeekend(date)) return 'weekend';
  return 'weekday';
}

function getDayTypeInfo(date, overrides = {}) {
  const dayType = getDayType(date, overrides);
  let reason = '';
  if (overrides.holiday) reason = '(手动假日)';
  else if (overrides.workday) reason = '(手动调休)';
  else if (isMakeupWorkday(date)) reason = '(调休工作日)';
  else if (isPublicHoliday(date)) reason = '(公共假日)';
  return { dayType, reason };
}

function getShiftsForDayType(dayType) {
  return SHIFTS_CONFIG[dayType] || [];
}

function isTimeInShift(hour, minute, shift) {
  const startH = shift.time[0], startM = shift.time[1];
  const endH = shift.time[2], endM = shift.time[3];
  const t = hour * 60 + minute;
  const s = startH * 60 + startM;
  const e = endH * 60 + endM;
  if (e > s) return t >= s && t < e;
  // 跨午夜 / crosses midnight
  return t >= s || t < e;
}

function getActiveShifts(hour, minute, dayType) {
  return getShiftsForDayType(dayType).filter(s => isTimeInShift(hour, minute, s));
}

function formatTime(hour, minute) {
  return String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
}

function formatShiftTime(shift) {
  return formatTime(shift.time[0], shift.time[1]) + ' - ' + formatTime(shift.time[2], shift.time[3]);
}

// 预留接口：获取当班工程师 / Reserved: fetch on-duty engineers
async function fetchOnDutyEngineers(shiftId, _date) {
  // TODO: 接入真实排班系统
  // TODO: connect a real scheduling system
  return MOCK_ENGINEERS[shiftId] || [];
}

// 预留接口：从服务端获取通知 / Reserved: fetch server notifications
async function fetchServerNotifications() {
  // TODO: 调用服务端通知 API / Call server notification API
  return [];
}

// 预留接口：从排班系统获取通知 / Reserved: fetch shift system notifications
async function fetchShiftSystemNotifications() {
  // TODO: 调用排班系统通知 API / Call shift system notification API
  return [];
}

// 导出 / Export
window.ShiftSchedule = {
  loadConfig,
  isPublicHoliday,
  isMakeupWorkday,
  isWeekend,
  getDayType,
  getDayTypeInfo,
  getShiftsForDayType,
  isTimeInShift,
  getActiveShifts,
  formatTime,
  formatShiftTime,
  getDateString,
  fetchOnDutyEngineers,
  fetchServerNotifications,
  fetchShiftSystemNotifications,
  isConfigLoaded: () => configLoaded
};
