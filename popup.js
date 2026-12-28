// ShiftClock Chrome Extension — Popup Logic
// 排班助手 Chrome 插件 — 弹出窗口逻辑

(function () {
  'use strict';

  // ---- 状态 / State ---- //
  let selectedDay = null;
  let overrides = { holiday: false, workday: false };
  let selectedHour = null;
  let selectedMinute = null;
  let notifications = [];  // 通知列表 / Notification list
  let timerId = null;
  let chartTimerId = null;

  // ---- 初始化 / Init ---- //
  document.addEventListener('DOMContentLoaded', async () => {
    await ShiftSchedule.loadConfig();

    const now = ShiftChart.getChinaTime();
    selectedDay = now.getDay();
    selectedHour = now.getHours();
    selectedMinute = now.getMinutes();

    initTabs();
    initWeekdayButtons(now);
    initOverrides();
    initTimeSlider(now);
    initNotificationIcon();

    // 初始通知检查 / Check notifications on open
    buildNotifications();

    render();
    updateCurrentTime();

    // 每秒更新时间 / Update time every second
    timerId = setInterval(updateCurrentTime, 1000);
    // 30秒刷新图表 / Refresh chart every 30s
    chartTimerId = setInterval(render, 30000);
  });

  // ---- Tab 切换 / Tab switching ---- //
  function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + tab).classList.add('active');
      });
    });
  }

  // ---- 星期按钮 / Weekday buttons ---- //
  function initWeekdayButtons(now) {
    const today = now.getDay();
    document.querySelectorAll('.weekday-btn').forEach(btn => {
      const day = parseInt(btn.dataset.day);
      if (day === today) btn.classList.add('active');
      btn.addEventListener('click', () => {
        document.querySelectorAll('.weekday-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedDay = day;
        render();
      });
    });
  }

  // ---- 假日/调休覆盖 / Holiday/workday overrides ---- //
  function initOverrides() {
    const hol = document.getElementById('holidayOverride');
    const work = document.getElementById('workdayOverride');

    hol.addEventListener('change', () => {
      overrides.holiday = hol.checked;
      if (hol.checked) { work.checked = false; overrides.workday = false; }
      render();
    });

    work.addEventListener('change', () => {
      overrides.workday = work.checked;
      if (work.checked) { hol.checked = false; overrides.holiday = false; }
      render();
    });
  }

  // ---- 时间滑块 / Time slider ---- //
  function initTimeSlider(now) {
    const slider = document.getElementById('timeSlider');
    slider.value = now.getHours() * 60 + now.getMinutes();

    slider.addEventListener('input', (e) => {
      const total = parseInt(e.target.value);
      selectedHour = Math.floor(total / 60);
      selectedMinute = total % 60;
      updateSelectedTimeDisplay();
      // 重绘图表以移动选择时间指针 / Redraw chart to move selection indicator
      render();
    });
  }

  // ---- 通知图标切换 / Notification icon toggle ---- //
  function initNotificationIcon() {
    document.getElementById('notificationIcon').addEventListener('click', () => {
      const bar = document.getElementById('notificationBar');
      bar.classList.toggle('hidden');
      // 打开通知栏时标记全部已读 / Mark all read when opened
      if (!bar.classList.contains('hidden')) {
        markAllNotificationsRead();
      }
    });
  }

  // ---- 通知构建 / Build notifications ---- //
  function buildNotifications() {
    notifications = [];

    // OT 提醒：每月 1-5 号 / OT reminder: 1st–5th of each month
    const now = ShiftChart.getChinaTime();
    const dayOfMonth = now.getDate();
    if (dayOfMonth >= 1 && dayOfMonth <= 5) {
      notifications.push({
        id: 'ot-' + now.getFullYear() + '-' + (now.getMonth() + 1),
        type: 'ot',
        text: '请提交上月加班 OT 记录 (截止本月5日)'
      });
    }

    // 预留：服务端通知 / Reserved: server notifications
    // const serverNotifs = await ShiftSchedule.fetchServerNotifications();
    // const shiftNotifs = await ShiftSchedule.fetchShiftSystemNotifications();

    // 从 storage 读取已关闭的通知 / Read dismissed notifications from storage
    loadDismissed(() => {
      renderNotifications();
      updateBadge();
    });
  }

  let dismissedIds = new Set();

  function loadDismissed(cb) {
    if (chrome && chrome.storage) {
      chrome.storage.local.get(['dismissedNotifs'], (result) => {
        dismissedIds = new Set(result.dismissedNotifs || []);
        cb();
      });
    } else {
      // 非插件环境（开发用） / Non-extension environment (dev)
      cb();
    }
  }

  function saveDismissed() {
    if (chrome && chrome.storage) {
      chrome.storage.local.set({ dismissedNotifs: [...dismissedIds] });
    }
  }

  function renderNotifications() {
    const list = document.getElementById('notificationList');
    const bar = document.getElementById('notificationBar');
    const visible = notifications.filter(n => !dismissedIds.has(n.id));

    if (visible.length === 0) {
      bar.classList.add('hidden');
      list.innerHTML = '';
      return;
    }

    list.innerHTML = visible.map(n => `
      <div class="notif-item" data-id="${n.id}">
        <div class="notif-icon ${n.type}">${n.type === 'ot' ? '⏰' : 'ℹ'}</div>
        <div class="notif-text">${n.text}</div>
        <button class="notif-close" data-id="${n.id}">&times;</button>
      </div>
    `).join('');

    // 关闭按钮 / Close button
    list.querySelectorAll('.notif-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        dismissedIds.add(id);
        saveDismissed();
        renderNotifications();
        updateBadge();
        // 通知 background 更新 badge / Tell background to update badge
        if (chrome && chrome.runtime) {
          chrome.runtime.sendMessage({ type: 'updateBadge', count: getUnreadCount() });
        }
      });
    });
  }

  function getUnreadCount() {
    return notifications.filter(n => !dismissedIds.has(n.id)).length;
  }

  function updateBadge() {
    const count = getUnreadCount();
    const badge = document.getElementById('notifBadge');
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
    // 通知 background / Tell background
    if (chrome && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'updateBadge', count });
    }
  }

  function markAllNotificationsRead() {
    // 目前通知没有 read/unread 状态，仅通过 badge 数量体现
    // Currently notifications only have dismiss state, badge reflects count
  }

  // ---- 主渲染 / Main render ---- //
  function render() {
    const result = ShiftChart.renderChart(selectedDay, overrides, selectedHour, selectedMinute);
    if (!result) return;

    ShiftChart.updateLegend(result.shifts);
    updateDayTypeDisplay(result.selectedDate);
    updateActiveShiftsList(result.dayType);
    updateEngineerList(result.dayType);
    updateSelectedTimeDisplay();
  }

  // ---- 更新当前时间 / Update current time display ---- //
  function updateCurrentTime() {
    const now = ShiftChart.getChinaTime();
    const timeStr = now.toLocaleTimeString('zh-CN', { hour12: false });
    document.getElementById('currentTime').textContent = timeStr;
  }

  // ---- 日期类型显示 / Day type display ---- //
  function updateDayTypeDisplay(selectedDate) {
    const info = ShiftSchedule.getDayTypeInfo(selectedDate, overrides);
    const dayTypeNames = { weekday: '工作日', weekend: '周末', holiday: '公共假日' };
    const weekdayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const dateStr = `${selectedDate.getMonth() + 1}/${selectedDate.getDate()} ${weekdayNames[selectedDay]}`;
    document.getElementById('dayTypeDisplay').textContent =
      `${dateStr} · ${dayTypeNames[info.dayType]} ${info.reason}`;
  }

  // ---- 当前在班列表 / Active shifts list ---- //
  function updateActiveShiftsList(dayType) {
    const now = ShiftChart.getChinaTime();
    const isToday = selectedDay === now.getDay();
    const container = document.getElementById('activeShiftsList');

    if (!isToday) {
      // 非今天显示全部班次 / Show all shifts for non-today
      const shifts = ShiftSchedule.getShiftsForDayType(dayType);
      container.innerHTML = shifts.map(s =>
        `<div class="shift-badge" style="background:${s.color}">${s.nameCN}<br><small>${ShiftSchedule.formatShiftTime(s)}</small></div>`
      ).join('');
      return;
    }

    const activeShifts = ShiftSchedule.getActiveShifts(now.getHours(), now.getMinutes(), dayType);
    if (activeShifts.length === 0) {
      container.innerHTML = '<span class="no-shift">当前无在班班次</span>';
      return;
    }

    container.innerHTML = activeShifts.map(s =>
      `<div class="shift-badge" style="background:${s.color}">${s.nameCN}<br><small>${ShiftSchedule.formatShiftTime(s)}</small></div>`
    ).join('');
  }

  // ---- 工程师列表 / Engineer list ---- //
  async function updateEngineerList(dayType) {
    const now = ShiftChart.getChinaTime();
    const isToday = selectedDay === now.getDay();
    const container = document.getElementById('engineerList');

    if (!isToday) {
      container.innerHTML = '<span class="no-shift">选择今天查看当班工程师</span>';
      return;
    }

    const activeShifts = ShiftSchedule.getActiveShifts(now.getHours(), now.getMinutes(), dayType);
    if (activeShifts.length === 0) {
      container.innerHTML = '<span class="no-shift">当前无在班工程师</span>';
      return;
    }

    let html = '';
    for (const shift of activeShifts) {
      const engineers = await ShiftSchedule.fetchOnDutyEngineers(shift.id, new Date());
      if (engineers.length > 0) {
        html += `<div style="font-size:11px;color:${shift.color};margin:4px 0 2px;font-weight:600">${shift.nameCN}</div>`;
        html += engineers.map(eng => {
          const roleClass = eng.role.toLowerCase();
          return `<div class="engineer-item">
            <span class="role-tag ${roleClass}">${eng.role}</span>
            <span class="eng-name">${eng.name}</span>
            <span class="eng-phone">${eng.phone}</span>
          </div>`;
        }).join('');
      }
    }

    container.innerHTML = html || '<span class="no-shift">当前无在班工程师</span>';
  }

  // ---- 选择时间显示 / Selected time display ---- //
  function updateSelectedTimeDisplay() {
    document.getElementById('selectedTime').textContent =
      ShiftSchedule.formatTime(selectedHour, selectedMinute);

    const now = ShiftChart.getChinaTime();
    const currentDay = now.getDay();
    const diff = selectedDay - currentDay;
    const selectedDate = new Date(now);
    selectedDate.setDate(selectedDate.getDate() + diff);
    const dayType = ShiftSchedule.getDayType(selectedDate, overrides);

    const shifts = ShiftSchedule.getActiveShifts(selectedHour, selectedMinute, dayType);
    const container = document.getElementById('selectedShifts');

    if (shifts.length === 0) {
      container.innerHTML = '<span class="no-shift">该时间无班次</span>';
      return;
    }

    container.innerHTML = shifts.map(s =>
      `<div class="shift-badge" style="background:${s.color}">${s.nameCN}</div>`
    ).join('');
  }

})();
