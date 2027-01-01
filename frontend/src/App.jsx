import { useState, useEffect, useRef, useCallback } from 'react';
import {
  getTransactions,
  getCategories,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setTransactionsBankStatus,
  addCategory,
  updateCategory,
  deleteCategory,
  getNewTransactions,
  checkAuth,
  logout,
} from './supabase';

import {
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  PieChart as PieChartIcon,
  Sun,
  Moon,
  LogOut,
  X,
  Trash2,
  Upload,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Menu,
  Camera,
  Bell,
} from 'lucide-react';

import Overview from './pages/Overview';
import Record from './pages/Record';
import Categories from './pages/Categories';
import Reports from './pages/Reports';
import Login from './pages/Login';
import NotificationToast from './components/NotificationToast';
import NotificationSettingsModal from './components/NotificationSettingsModal';
import { OrnateFrame, GoldDivider, RoyalCrown, NavQuillIcon, NavShieldIcon, NavScrollIcon } from './components/CathedralDecor';
import {
  sendTransactionNotification,
  getNotificationSettings,
  isInKindTransaction,
  isBankDeposited,
  withBankDepositTag,
  cleanTransactionNote,
} from './services/notificationService';

const CATEGORY_COLORS = [
  '#EF4444', '#F87171', '#F97316', '#EAB308', '#84CC16', '#10B981',
  '#059669', '#14B8A6', '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#D946EF', '#EC4899', '#71717A',
];

const getLocalDateString = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const round2 = (n) => {
  const rounded = Math.round((Number(n) || 0) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem('isLoggedIn') === 'true');
  const [showLoginScreen, setShowLoginScreen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : true;
  });
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, type: '', title: '', message: '' });
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: '', message: '' });
  const [toasts, setToasts] = useState([]);
  const [, setNotifCount] = useState(0);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [isSubmittingTx, setIsSubmittingTx] = useState(false);
  const [isSubmittingCat, setIsSubmittingCat] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const lastIdRef = useRef(null);
  const mainRef = useRef(null);

  const showSuccess = (title, message) => {
    setSuccessModal({ isOpen: true, title, message });
    setTimeout(() => setSuccessModal((prev) => ({ ...prev, isOpen: false })), 2500);
  };

  const dismissToast = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const playAppNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(1500, audioCtx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch {
      // Ignore audio autoplay restrictions
    }
  };

  const setUnreadBadge = (count) => {
    if ('setAppBadge' in navigator) {
      if (count > 0) navigator.setAppBadge(count).catch(() => {});
      else navigator.clearAppBadge().catch(() => {});
    }
  };

  const setupPWAWorker = useCallback(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const sendWebNotification = (title, body) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((reg) => {
            reg.showNotification(title, {
              body,
              icon: '/pwa-192x192.png?v=7',
              badge: '/pwa-192x192.png',
              vibrate: [200, 100, 200],
              tag: 'hwp-transaction',
              renotify: true,
              data: { url: '/' },
            });
          })
          .catch(() => {
            new Notification(title, { body, icon: '/pwa-192x192.png?v=7' });
          });
      } else {
        new Notification(title, { body, icon: '/pwa-192x192.png?v=7', vibrate: [200, 100, 200] });
      }
    } catch {
      // Ignore unsupported notification contexts
    }
  };

  const requestNotificationPermission = useCallback(async () => {
    try {
      setupPWAWorker();
      if (!('Notification' in window)) return;
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    } catch {
      // Ignore permission prompt errors
    }
  }, [setupPWAWorker]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingBankDeposited, setEditingBankDeposited] = useState(false);
  const [donationType, setDonationType] = useState('CASH');
  const [formData, setFormData] = useState(() => ({
    transaction_date: getLocalDateString(),
    type: 'EXPENSE',
    description: '',
    amount: '',
    note: '',
  }));
  const [categoryFormData, setCategoryFormData] = useState({
    id: null,
    name: '',
    type: 'EXPENSE',
    color: CATEGORY_COLORS[11],
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [viewImageUrl, setViewImageUrl] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(() => {
    const st = typeof window !== 'undefined' ? window.history.state : null;
    if (st?.__hwp) {
      const staffOnly = st.menu === 'record' || st.menu === 'categories';
      if (staffOnly && sessionStorage.getItem('isLoggedIn') !== 'true') return 'overview';
      return st.menu || 'overview';
    }
    return sessionStorage.getItem('activeMenu') || 'overview';
  });
  const [reportMonthDetail, setReportMonthDetail] = useState(() => {
    const st = typeof window !== 'undefined' ? window.history.state : null;
    return st?.__hwp && st.menu === 'reports' ? (st.monthDetail ?? null) : null;
  });
  const [reportWeek, setReportWeek] = useState(() => {
    const st = typeof window !== 'undefined' ? window.history.state : null;
    return st?.__hwp && st.menu === 'reports' && st.monthDetail ? (st.week ?? 'all') : 'all';
  });
  const [overviewExpenseCategory, setOverviewExpenseCategory] = useState(null);
  const [overviewIncomeCategory, setOverviewIncomeCategory] = useState(null);
  const isLoggedInRef = useRef(isLoggedIn);
  useEffect(() => {
    isLoggedInRef.current = isLoggedIn;
  }, [isLoggedIn]);

  useEffect(() => {
    sessionStorage.setItem('activeMenu', activeMenu);
  }, [activeMenu]);

  // ── History / Mobile Back Button Management ──
  const getRootHistoryState = useCallback(
    () => ({
      __hwp: true,
      depth: 0,
      menu: 'overview',
      monthDetail: null,
      week: 'all',
      showLogin: false,
      overlay: null,
    }),
    []
  );

  const readHistoryState = () => {
    const st = window.history.state;
    return st && st.__hwp ? st : getRootHistoryState();
  };

  const applyHistoryState = useCallback(
    (rawState) => {
      const st = rawState && rawState.__hwp ? rawState : getRootHistoryState();
      const staffOnly = st.menu === 'record' || st.menu === 'categories';
      const safeMenu = staffOnly && !isLoggedInRef.current ? 'overview' : st.menu || 'overview';
      const safeMonth = safeMenu === 'reports' ? (st.monthDetail ?? null) : null;
      const safeWeek = safeMenu === 'reports' && safeMonth ? (st.week ?? 'all') : 'all';

      setActiveMenu(safeMenu);
      setReportMonthDetail(safeMonth);
      setReportWeek(safeWeek);
      setShowLoginScreen(Boolean(st.showLogin) && !isLoggedInRef.current);

      setIsMobileMenuOpen(st.overlay === 'menu');
      if (st.overlay !== 'form') setIsFormOpen(false);
      if (st.overlay !== 'categoryForm') setIsCategoryFormOpen(false);
      if (st.overlay !== 'image') setIsImageModalOpen(false);
      if (st.overlay !== 'notif') setIsNotifModalOpen(false);
      if (st.overlay !== 'delete') setDeleteModal((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
      if (st.overlay !== 'overviewExpense') setOverviewExpenseCategory(null);
      if (st.overlay !== 'overviewIncome') setOverviewIncomeCategory(null);
    },
    [getRootHistoryState]
  );

  useEffect(() => {
    if (!window.history.state?.__hwp) {
      const root = getRootHistoryState();
      window.history.replaceState(root, '');
      const initialMenu = sessionStorage.getItem('activeMenu') || 'overview';
      if (initialMenu !== 'overview') {
        const staffOnly = initialMenu === 'record' || initialMenu === 'categories';
        const safeInitial = staffOnly && !isLoggedInRef.current ? 'overview' : initialMenu;
        if (safeInitial !== 'overview') {
          window.history.pushState({ ...root, depth: 1, menu: safeInitial }, '');
        }
      }
    }

    const onPopState = (event) => {
      applyHistoryState(event.state);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyHistoryState, getRootHistoryState]);

  const pushOverlay = (name) => {
    const cur = readHistoryState();
    if (cur.overlay === name) return;
    window.history.pushState({ ...cur, depth: cur.depth + 1, overlay: name }, '');
  };

  const closeOverlay = (name, hideFn) => {
    hideFn();
    const cur = readHistoryState();
    if (cur.overlay === name && cur.depth > 0) {
      window.history.back();
    }
  };

  const navigateMenu = (menuId) => {
    const cur = readHistoryState();
    const fromDrawer = cur.overlay === 'menu';
    setIsMobileMenuOpen(false);

    if (menuId === cur.menu && cur.monthDetail === null && cur.week === 'all' && !cur.showLogin) {
      if (fromDrawer && cur.depth > 0) window.history.back();
      return;
    }

    const nextState = {
      __hwp: true,
      depth: fromDrawer ? cur.depth : cur.depth + 1,
      menu: menuId,
      monthDetail: null,
      week: 'all',
      showLogin: false,
      overlay: null,
    };
    if (fromDrawer) window.history.replaceState(nextState, '');
    else window.history.pushState(nextState, '');

    setActiveMenu(menuId);
    setReportMonthDetail(null);
    setReportWeek('all');
    setShowLoginScreen(false);
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenMobileMenu = () => {
    setIsMobileMenuOpen(true);
    pushOverlay('menu');
  };

  const handleCloseMobileMenu = () => {
    closeOverlay('menu', () => setIsMobileMenuOpen(false));
  };

  const handleOpenLogin = () => {
    const cur = readHistoryState();
    const fromDrawer = cur.overlay === 'menu';
    setIsMobileMenuOpen(false);
    setShowLoginScreen(true);
    const next = { ...cur, depth: fromDrawer ? cur.depth : cur.depth + 1, showLogin: true, overlay: null };
    if (fromDrawer) window.history.replaceState(next, '');
    else window.history.pushState(next, '');
  };

  const handleCloseLogin = () => {
    setShowLoginScreen(false);
    const cur = readHistoryState();
    if (cur.showLogin && cur.depth > 0) {
      window.history.back();
    }
  };

  const handleOpenNotifModal = () => {
    const cur = readHistoryState();
    const fromDrawer = cur.overlay === 'menu';
    setIsMobileMenuOpen(false);
    setIsNotifModalOpen(true);
    const next = { ...cur, depth: fromDrawer ? cur.depth : cur.depth + 1, overlay: 'notif' };
    if (fromDrawer) window.history.replaceState(next, '');
    else window.history.pushState(next, '');
  };

  const handleSelectReportMonth = (month, replace = false) => {
    const cur = readHistoryState();
    if (month === null) {
      if (cur.week !== 'all' && cur.depth >= 2) {
        window.history.go(-2);
        return;
      }
      if (cur.monthDetail !== null && cur.depth > 0) {
        window.history.back();
        return;
      }
      setReportMonthDetail(null);
      setReportWeek('all');
      return;
    }

    const shouldReplace = replace || cur.monthDetail !== null;
    const next = {
      ...cur,
      depth: shouldReplace ? cur.depth : cur.depth + 1,
      menu: 'reports',
      monthDetail: month,
      week: 'all',
      overlay: null,
    };
    if (shouldReplace) window.history.replaceState(next, '');
    else window.history.pushState(next, '');
    setReportMonthDetail(month);
    setReportWeek('all');
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectReportWeek = (week) => {
    const cur = readHistoryState();
    if (week === 'all') {
      if (cur.week !== 'all' && cur.depth > 0) {
        window.history.back();
        return;
      }
      setReportWeek('all');
      return;
    }

    const shouldReplace = cur.week !== 'all';
    const next = {
      ...cur,
      depth: shouldReplace ? cur.depth : cur.depth + 1,
      week,
      overlay: null,
    };
    if (shouldReplace) window.history.replaceState(next, '');
    else window.history.pushState(next, '');
    setReportWeek(week);
  };

  const handleSelectOverviewExpenseCategory = (cat) => {
    if (cat) {
      setOverviewExpenseCategory(cat);
      pushOverlay('overviewExpense');
    } else {
      closeOverlay('overviewExpense', () => setOverviewExpenseCategory(null));
    }
  };

  const handleSelectOverviewIncomeCategory = (cat) => {
    if (cat) {
      setOverviewIncomeCategory(cat);
      pushOverlay('overviewIncome');
    } else {
      closeOverlay('overviewIncome', () => setOverviewIncomeCategory(null));
    }
  };

  const handleOpenImageModal = (url) => {
    setViewImageUrl(url);
    setIsImageModalOpen(true);
    pushOverlay('image');
  };

  const handleCloseImageModal = () => {
    closeOverlay('image', () => setIsImageModalOpen(false));
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    const meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', isDarkMode ? '#131210' : '#F7F4EC');
  }, [isDarkMode]);

  const fetchTransactions = () => getTransactions().then((data) => setTransactions(data));
  const fetchCategories = () => getCategories().then((data) => setCategories(data));

  useEffect(() => {
    const authCheck = checkAuth()
      .then((data) => {
        if (data.is_logged_in) {
          setIsLoggedIn(true);
          sessionStorage.setItem('isLoggedIn', 'true');
        } else {
          setIsLoggedIn(false);
          sessionStorage.removeItem('isLoggedIn');
        }
      })
      .catch(() => console.error('Auth check failed'));

    Promise.all([fetchTransactions(), fetchCategories(), authCheck]).finally(() => setLoading(false));

    setupPWAWorker();
    const timer =
      'Notification' in window && Notification.permission === 'default'
        ? setTimeout(() => requestNotificationPermission(), 3000)
        : null;
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [setupPWAWorker, requestNotificationPermission]);

  useEffect(() => {
    const clearOnFocus = () => {
      setNotifCount(0);
      if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(() => {});
    };
    const onVisibility = () => {
      if (!document.hidden) clearOnFocus();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', clearOnFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', clearOnFocus);
    };
  }, []);

  useEffect(() => {
    if (lastIdRef.current === null && transactions.length > 0) {
      lastIdRef.current = Math.max(...transactions.map((t) => parseInt(t.id, 10) || 0));
    }
  }, [transactions]);

  useEffect(() => {
    let interval;
    const startPolling = () => {
      interval = setInterval(async () => {
        if (lastIdRef.current === null) return;
        try {
          const data = await getNewTransactions(lastIdRef.current);
          if (Array.isArray(data) && data.length > 0) {
            const maxId = Math.max(...data.map((t) => parseInt(t.id, 10) || 0));
            lastIdRef.current = maxId;
            const notifSettings = getNotificationSettings();
            if (notifSettings.enabled !== false) {
              playAppNotificationSound();
              const newCount = data.length;
              setNotifCount((prev) => {
                const total = prev + newCount;
                setUnreadBadge(total);
                return total;
              });
              const first = data[0];
              const typeLabel = first.type === 'INCOME' ? 'รายรับใหม่' : 'รายจ่ายใหม่';
              const amountLabel = `฿${Number(first.amount).toLocaleString('th-TH')}`;
              sendWebNotification(
                `HWP — ${typeLabel}${newCount > 1 ? ` (+${newCount} รายการ)` : ''}`,
                `${first.description}: ${amountLabel}`
              );
              setToasts((prev) => [
                ...prev.slice(-4),
                ...data.map((t) => ({ ...t, id: `toast-${t.id}-${Date.now()}` })),
              ]);
            }
            fetchTransactions();
          }
        } catch (err) {
          console.warn('Polling new transactions failed:', err);
        }
      }, 30000);
    };
    const timeout = setTimeout(startPolling, 5000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  const handleOpenAddTransaction = () => {
    setEditingId(null);
    setEditingBankDeposited(false);
    setDonationType('CASH');
    setFormData({ transaction_date: getLocalDateString(), type: 'EXPENSE', description: '', amount: '', note: '' });
    setImagePreview(null);
    setIsFormOpen(true);
    pushOverlay('form');
  };

  const handleOpenEditTransaction = (tx) => {
    setEditingId(tx.id);
    setEditingBankDeposited(isBankDeposited(tx));
    setDonationType(isInKindTransaction(tx) ? 'IN_KIND' : 'CASH');
    setFormData({
      transaction_date: tx.transaction_date,
      type: tx.type,
      description: tx.description,
      amount: tx.amount,
      note: cleanTransactionNote(tx.note),
    });
    setImagePreview(tx.image_url || null);
    setIsFormOpen(true);
    pushOverlay('form');
  };

  const handleDeleteTransaction = (id) => {
    setDeleteModal({
      isOpen: true,
      id,
      type: 'TRANSACTION',
      title: 'ต้องการลบรายการนี้?',
      message: 'การลบรายการนี้จะไม่สามารถกู้คืนได้ กรุณายืนยันการดำเนินการ',
    });
    pushOverlay('delete');
  };

  const confirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    const { id, type } = deleteModal;
    try {
      closeOverlay('delete', () => setDeleteModal((prev) => ({ ...prev, isOpen: false })));
      if (type === 'TRANSACTION') {
        const res = await deleteTransaction(id);
        if (res.status === 'success') {
          fetchTransactions();
          showSuccess('ลบสำเร็จ', 'ข้อมูลรายการถูกลบเรียบร้อยแล้ว');
        } else {
          alert(res.message || 'เกิดข้อผิดพลาด');
        }
      } else if (type === 'CATEGORY') {
        const res = await deleteCategory(id);
        if (res.status === 'success') {
          fetchCategories();
          showSuccess('ลบสำเร็จ', 'หมวดหมู่ถูกลบเรียบร้อยแล้ว');
        } else {
          alert(res.message || 'เกิดข้อผิดพลาด');
        }
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 600;
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > MAX) {
            h *= MAX / w;
            w = MAX;
          }
        } else if (h > MAX) {
          w *= MAX / h;
          h = MAX;
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        setImagePreview(canvas.toDataURL('image/jpeg', 0.6));
      };
    };
  };

  const handleSubmitTransaction = async (e) => {
    e.preventDefault();
    if (isSubmittingTx) return;
    const isEdit = !!editingId;
    setIsSubmittingTx(true);
    try {
      const rawNote = cleanTransactionNote(formData.note);
      const isInKindPayload = formData.type === 'INCOME' && donationType === 'IN_KIND';
      let finalNote = isInKindPayload ? `[สิ่งของ/จ่ายให้] ${rawNote}`.trim() : rawNote;
      if (isEdit && editingBankDeposited && !isInKindPayload) {
        finalNote = withBankDepositTag(finalNote, true);
      }

      const payload = { ...formData, note: finalNote, image_url: imagePreview };
      const res = isEdit ? await updateTransaction(editingId, payload) : await addTransaction(payload);

      if (res.status === 'success') {
        if (!isEdit && Array.isArray(res.data) && res.data.length > 0) {
          const insertedMaxId = Math.max(...res.data.map((r) => parseInt(r.id, 10) || 0));
          if (insertedMaxId > (lastIdRef.current || 0)) {
            lastIdRef.current = insertedMaxId;
          }
        }
        fetchTransactions();
        closeOverlay('form', () => setIsFormOpen(false));
        showSuccess(
          isEdit ? 'แก้ไขสำเร็จ' : 'บันทึกสำเร็จ',
          isEdit ? 'อัปเดตข้อมูลรายการเรียบร้อยแล้ว' : 'เพิ่มรายการใหม่เรียบร้อยแล้ว'
        );

        sendTransactionNotification(payload, isEdit ? 'UPDATE' : 'ADD');

        if (!isEdit) {
          const typeLabel = formData.type === 'INCOME' ? 'บันทึกรายรับ' : 'บันทึกรายจ่าย';
          const amountLabel = `฿${fmt(formData.amount)}`;
          sendWebNotification(`HWP — ${typeLabel}สำเร็จ`, `${formData.description}: ${amountLabel}`);
          setNotifCount((prev) => {
            const total = prev + 1;
            setUnreadBadge(total);
            return total;
          });
        }
      } else {
        alert('ไม่สามารถบันทึกได้: ' + (res.message || JSON.stringify(res)));
      }
    } catch (err) {
      console.error(err);
      alert('เซิร์ฟเวอร์มีปัญหา กรุณาลองใหม่');
    } finally {
      setIsSubmittingTx(false);
    }
  };

  const handleSetWeekBankStatus = async (weekTransactions, deposited, label) => {
    const res = await setTransactionsBankStatus(weekTransactions, deposited);
    if (res.updatedRows && res.updatedRows.length > 0) {
      const updatedNoteById = new Map(res.updatedRows.map((r) => [String(r.id), r.note]));
      setTransactions((prev) =>
        prev.map((t) => (updatedNoteById.has(String(t.id)) ? { ...t, note: updatedNoteById.get(String(t.id)) } : t))
      );
    }
    if (res.status === 'success') {
      showSuccess(
        deposited ? 'นำเข้าธนาคารแล้ว' : 'ยกเลิกสถานะเข้าธนาคาร',
        deposited
          ? `อัปเดตสถานะ ${label} (${res.updatedCount} รายการ) เรียบร้อยแล้ว`
          : `ย้าย ${label} (${res.updatedCount} รายการ) กลับเป็นยังไม่ได้เข้าธนาคารแล้ว`
      );
      return true;
    }
    alert('ไม่สามารถอัปเดตสถานะธนาคารได้: ' + (res.message || 'กรุณาลองใหม่อีกครั้ง'));
    fetchTransactions();
    return false;
  };

  const handleOpenAddCategory = () => {
    setCategoryFormData({ id: null, name: '', type: 'EXPENSE', color: CATEGORY_COLORS[11] });
    setIsCategoryFormOpen(true);
    pushOverlay('categoryForm');
  };

  const handleOpenEditCategory = (cat) => {
    setCategoryFormData(cat);
    setIsCategoryFormOpen(true);
    pushOverlay('categoryForm');
  };

  const handleDeleteCategory = (id) => {
    setDeleteModal({
      isOpen: true,
      id,
      type: 'CATEGORY',
      title: 'ต้องการลบหมวดหมู่นี้?',
      message: 'การลบหมวดหมู่จะไม่สามารถกู้คืนได้ กรุณายืนยันการดำเนินการ',
    });
    pushOverlay('delete');
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingCat) return;
    const isEdit = !!categoryFormData.id;
    const trimmedName = (categoryFormData.name || '').trim();
    if (!trimmedName) {
      alert('กรุณากรอกชื่อหมวดหมู่');
      return;
    }
    const payload = { ...categoryFormData, name: trimmedName };
    setIsSubmittingCat(true);
    try {
      const res = isEdit ? await updateCategory(categoryFormData.id, payload) : await addCategory(payload);
      if (res.status === 'success') {
        fetchCategories();
        closeOverlay('categoryForm', () => setIsCategoryFormOpen(false));
        showSuccess(
          isEdit ? 'แก้ไขสำเร็จ' : 'เพิ่มสำเร็จ',
          `หมวดหมู่ "${trimmedName}" ${isEdit ? 'ถูกแก้ไขเรียบร้อยแล้ว' : 'ถูกสร้างเรียบร้อยแล้ว'}`
        );
      } else {
        alert(res.message);
      }
    } catch (err) {
      console.error(err);
      alert('บันทึกไม่สำเร็จ');
    } finally {
      setIsSubmittingCat(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    isLoggedInRef.current = false;
    setIsLoggedIn(false);
    setActiveMenu('overview');
    setReportMonthDetail(null);
    setReportWeek('all');
    setIsMobileMenuOpen(false);
    window.history.replaceState(getRootHistoryState(), '');
  };

  const fmt = (n) => {
    const val = round2(n);
    const hasFraction = Math.abs(val % 1) > 0;
    return val.toLocaleString(
      'th-TH',
      hasFraction ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }
    );
  };

  const formatThaiDate = (d) => {
    if (!d) return '-';
    const parts = String(d).split('-');
    const dateObj =
      parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : new Date(d);
    return Number.isNaN(dateObj.getTime())
      ? '-'
      : dateObj.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const menuItems = [
    { id: 'overview', icon: LayoutDashboard, label: 'ภาพรวม', shortLabel: 'ภาพรวม' },
    ...(isLoggedIn
      ? [
          { id: 'record', icon: ArrowLeftRight, label: 'บันทึกการเงิน', shortLabel: 'บันทึก' },
          { id: 'categories', icon: Tags, label: 'ประเภทรายการ', shortLabel: 'หมวดหมู่' },
        ]
      : []),
    { id: 'reports', icon: PieChartIcon, label: 'รายงานการเงิน', shortLabel: 'รายงาน' },
  ];

  // ================= Loading Screen =================
  if (loading) {
    return (
      <div className="h-screen bg-[#F7F4EC] dark:bg-[#131210] flex flex-col items-center justify-center gap-6 px-6 select-none">
        <div className="relative w-44 h-44 rounded-full overflow-hidden border-2 border-[#e5c16c] shadow-[0_0_34px_rgba(216,177,94,0.48)] flex items-center justify-center shrink-0">
          <img src="/logo.png?v=7" alt="Logo" className="w-full h-full object-cover scale-[1.04]" />
        </div>
        <div className="text-center">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-wider text-gold uppercase">
            The House of Worship
          </h1>
          <p className="font-display text-sm tracking-[0.2em] text-[#9b7631] dark:text-[#d8b15e] mt-1 uppercase">
            and Pray
          </p>
        </div>
        <div className="gold-progress-track w-44 h-2 rounded-full p-0.5 overflow-hidden">
          <div className="gold-progress-fill h-full w-2/3 rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  // ================= Login Screen =================
  if (!isLoggedIn && showLoginScreen) {
    return (
      <Login
        onLogin={() => {
          sessionStorage.setItem('isLoggedIn', 'true');
          isLoggedInRef.current = true;
          setIsLoggedIn(true);
          setShowLoginScreen(false);
          const cur = readHistoryState();
          if (cur.showLogin && cur.depth > 0) {
            window.history.back();
          } else {
            window.history.replaceState({ ...cur, showLogin: false, overlay: null }, '');
          }
          if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
            setTimeout(() => requestNotificationPermission(), 500);
          }
        }}
        onBack={handleCloseLogin}
      />
    );
  }

  // ================= Main App Shell =================
  return (
    <div className="h-screen flex overflow-hidden relative">
      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-[#040812]/65 backdrop-blur-sm z-[50] animate-fade-in"
          onClick={handleCloseMobileMenu}
        />
      )}

      {/* Ornate Cathedral Sidebar */}
      <aside
        className={`cathedral-sidebar w-64 h-full flex flex-col justify-between shrink-0 z-[55] lg:z-20 fixed lg:relative left-0 transition-transform duration-200 ease-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } overflow-y-auto custom-scrollbar`}
      >
        <div>
          {/* Clean Luxury Crest Branding with Radiant Sunburst Halo & Overlapping Ribbon */}
          <div className="relative overflow-hidden px-5 pt-7 pb-5 flex flex-col items-center text-center">
            {/* Soft warm sunburst glow + delicate golden rays behind crest */}
            <div
              aria-hidden="true"
              className="sidebar-crest-halo pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-60 h-60 rounded-full"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 w-52 h-52 rounded-full bg-[radial-gradient(circle,rgba(242,202,108,0.42)_0%,rgba(232,190,94,0.12)_46%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(242,202,108,0.34)_0%,rgba(218,176,84,0.1)_48%,transparent_72%)]"
            />

            <button
              type="button"
              onClick={handleCloseMobileMenu}
              className="lg:hidden btn-ghost absolute top-3 right-3 p-1.5 z-20"
              aria-label="ปิดเมนู"
            >
              <X size={16} />
            </button>

            <div className="relative z-10 w-36 h-36 rounded-full overflow-hidden border-2 border-[#e6c36f] shadow-[0_0_28px_rgba(220,178,88,0.45)] flex items-center justify-center shrink-0">
              <img
                src="/logo.png?v=7"
                alt="Logo"
                className="w-full h-full object-cover scale-[1.04]"
              />
            </div>

            <h1 className="relative z-20 mt-3 font-display text-[15px] font-bold leading-snug tracking-wider text-gold uppercase">
              The House of
              <span className="block text-[13px] tracking-[0.12em] mt-0.5">Worship and Pray</span>
            </h1>

            <p className="relative z-10 mt-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#8f6c28] dark:text-[#d8b15e]">
              Church Accounting
            </p>
          </div>

          <GoldDivider className="px-5 mb-3" />

          {/* Clean Sleek Primary Nav with miniature right-hand gold art icons */}
          <nav className="px-3.5 space-y-1">
            {menuItems.map((menu) => {
              const isActive = activeMenu === menu.id;
              const Icon = menu.icon;
              const ArtIcon =
                menu.id === 'record'
                  ? NavQuillIcon
                  : menu.id === 'categories'
                    ? NavShieldIcon
                    : menu.id === 'reports'
                      ? NavScrollIcon
                      : null;
              return (
                <button
                  key={menu.id}
                  type="button"
                  onClick={() => navigateMenu(menu.id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'nav-ribbon-active'
                      : 'border border-transparent text-[#4d4332] dark:text-[#ded5c2] hover:bg-[#d8b15e]/10 hover:text-[#1E1B16] dark:hover:text-[#FFF6DE]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={16}
                      strokeWidth={1.8}
                      className={isActive ? 'text-[#9e701e] dark:text-[#F4D688] shrink-0' : 'text-[#b08d47] dark:text-[#d8b15e] shrink-0'}
                    />
                    <span className="truncate">{menu.label}</span>
                  </span>
                  {ArtIcon && <ArtIcon size={17} className={isActive ? 'opacity-100' : 'opacity-85'} />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Controls */}
        <div className="p-3.5 space-y-2.5">
          <GoldDivider className="px-1 mb-1.5" />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border border-[#d2b26c]/45 dark:border-[#d8b15e]/32 bg-white/55 dark:bg-white/[0.03] text-[#5c513d] dark:text-[#e6dcc0] hover:bg-[#d8b15e]/12 transition-colors cursor-pointer"
            >
              {isDarkMode ? (
                <Sun size={15} strokeWidth={1.75} className="text-[#f2d68d]" />
              ) : (
                <Moon size={15} strokeWidth={1.75} className="text-[#8c6422]" />
              )}
              <span>{isDarkMode ? 'โหมดสว่าง' : 'โหมดมืด'}</span>
            </button>

            {isLoggedIn && (
              <button
                type="button"
                onClick={handleOpenNotifModal}
                className="w-9 h-9 rounded-xl flex items-center justify-center bg-emerald-500/16 border border-emerald-500/45 text-emerald-600 dark:text-[#34D399] hover:bg-emerald-500/24 transition-colors cursor-pointer shrink-0"
                title="แจ้งเตือน LINE"
                aria-label="แจ้งเตือน LINE"
              >
                <Bell size={16} strokeWidth={1.85} />
              </button>
            )}

            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-[#FF9595] hover:bg-rose-500/18 transition-colors cursor-pointer shrink-0"
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
              >
                <LogOut size={16} strokeWidth={1.85} />
              </button>
            )}
          </div>

          {!isLoggedIn && (
            <button
              type="button"
              onClick={handleOpenLogin}
              className="w-full btn-secondary px-3.5 py-2.5 text-[13px] flex items-center justify-between gap-2 rounded-xl"
            >
              <span className="flex items-center gap-2.5">
                <RoyalCrown width={24} height={15} className="shrink-0" />
                <span className="font-medium">สำหรับเจ้าหน้าที่</span>
              </span>
              <span className="w-6 h-6 rounded-full bg-[#d8b15e]/18 border border-[#d2b26c]/60 flex items-center justify-center shrink-0">
                <Lock size={12} strokeWidth={2} className="text-[#9a6e1e] dark:text-[#f2d68d]" />
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-[#F7F4EC]/94 dark:bg-[#131210]/94 backdrop-blur-md border-b border-[#cca652]/40 dark:border-[#d8b15e]/35 z-[40] flex items-center justify-between px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#e5c16c] flex items-center justify-center shrink-0">
            <img src="/logo.png?v=7" alt="Logo" className="w-full h-full object-cover scale-[1.04]" />
          </div>
          <span className="font-display text-sm font-bold tracking-wider text-gold uppercase truncate">
            HWP Accounting
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="btn-ghost p-2"
            aria-label="สลับโหมดสี"
          >
            {isDarkMode ? <Sun size={17} strokeWidth={1.75} className="text-[#f2d68d]" /> : <Moon size={17} strokeWidth={1.75} />}
          </button>
          {isLoggedIn && (
            <button
              type="button"
              onClick={handleOpenNotifModal}
              className="btn-ghost p-2"
              aria-label="แจ้งเตือน LINE"
            >
              <Bell size={17} strokeWidth={1.75} className="text-emerald-500" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main
        ref={mainRef}
        className="flex-1 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 pt-20 lg:pt-8 pb-24 lg:pb-12 custom-scrollbar w-full"
      >
        {activeMenu === 'overview' && (
          <Overview
            transactions={transactions}
            categories={categories}
            formatThaiDate={formatThaiDate}
            fmt={fmt}
            handleViewImage={handleOpenImageModal}
            setActiveMenu={navigateMenu}
            isLoggedIn={isLoggedIn}
            selectedExpenseCategory={overviewExpenseCategory}
            setSelectedExpenseCategory={handleSelectOverviewExpenseCategory}
            selectedIncomeCategory={overviewIncomeCategory}
            setSelectedIncomeCategory={handleSelectOverviewIncomeCategory}
          />
        )}
        {activeMenu === 'record' && (
          <Record
            transactions={transactions}
            formatThaiDate={formatThaiDate}
            fmt={fmt}
            handleViewImage={handleOpenImageModal}
            handleOpenAddTransaction={handleOpenAddTransaction}
            handleOpenEditTransaction={handleOpenEditTransaction}
            handleDeleteTransaction={handleDeleteTransaction}
          />
        )}
        {activeMenu === 'categories' && (
          <Categories
            categories={categories}
            transactions={transactions}
            handleOpenAddCategory={handleOpenAddCategory}
            handleOpenEditCategory={handleOpenEditCategory}
            handleDeleteCategory={handleDeleteCategory}
          />
        )}
        {activeMenu === 'reports' && (
          <Reports
            transactions={transactions}
            categories={categories}
            fmt={fmt}
            formatThaiDate={formatThaiDate}
            handleViewImage={handleOpenImageModal}
            handleOpenEditTransaction={handleOpenEditTransaction}
            handleDeleteTransaction={handleDeleteTransaction}
            handleSetWeekBankStatus={handleSetWeekBankStatus}
            isLoggedIn={isLoggedIn}
            selectedMonthDetail={reportMonthDetail}
            onSelectMonth={handleSelectReportMonth}
            selectedWeek={reportWeek}
            onSelectWeek={handleSelectReportWeek}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-[40] bg-[#F7F4EC]/96 dark:bg-[#131210]/96 backdrop-blur-md border-t border-[#cca652]/40 dark:border-[#d8b15e]/35 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around">
          {menuItems.map((menu) => {
            const isActive = activeMenu === menu.id;
            const Icon = menu.icon;
            return (
              <button
                key={menu.id}
                type="button"
                onClick={() => navigateMenu(menu.id)}
                className={`flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-xl min-w-[56px] transition-all cursor-pointer ${
                  isActive
                    ? 'text-[#7a5415] dark:text-[#FFE39A] bg-[#d8b15e]/15 border border-[#d8b15e]/45'
                    : 'text-[#8c7b59] dark:text-[#a89f85] border border-transparent'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.1 : 1.7} />
                <span className="text-[10px] font-medium leading-none">{menu.shortLabel}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleOpenMobileMenu}
            className="flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-xl min-w-[56px] text-[#8c7b59] dark:text-[#a89f85] border border-transparent cursor-pointer"
          >
            <Menu size={18} strokeWidth={1.7} />
            <span className="text-[10px] font-medium leading-none">เมนู</span>
          </button>
        </div>
      </nav>

      <NotificationToast toasts={toasts} onDismiss={dismissToast} />

      {/* 1. Transaction Form Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#040812]/75 backdrop-blur-sm animate-fade-in"
          onClick={() => closeOverlay('form', () => setIsFormOpen(false))}
        >
          <div className="w-[94vw] sm:w-full max-w-lg animate-zoom-in" onClick={(e) => e.stopPropagation()}>
            <OrnateFrame className="flex flex-col max-h-[90vh]" cornerSize={26}>
              <div className="flex justify-between items-center px-6 py-5 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25 shrink-0">
                <h3 className="font-serif text-xl font-bold text-gold tracking-tight">
                  {editingId ? 'แก้ไขรายการ' : 'เพิ่มรายการใหม่'}
                </h3>
                <button
                  type="button"
                  onClick={() => closeOverlay('form', () => setIsFormOpen(false))}
                  className="btn-ghost p-2"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmitTransaction} className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
                <div className="surface-inset grid grid-cols-2 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'INCOME', description: '' })}
                    className={`py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      formData.type === 'INCOME'
                        ? 'bg-emerald-700 text-[#fff8e6] border border-[#ebd089]/80'
                        : 'text-[#6f5d3e] dark:text-[#c7bd9f]'
                    }`}
                  >
                    รายรับ
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'EXPENSE', description: '' })}
                    className={`py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      formData.type === 'EXPENSE'
                        ? 'bg-rose-800 text-[#fff8e6] border border-[#ebd089]/80'
                        : 'text-[#6f5d3e] dark:text-[#c7bd9f]'
                    }`}
                  >
                    รายจ่าย
                  </button>
                </div>

                {formData.type === 'INCOME' && (
                  <div className="surface-inset p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#5c4824] dark:text-[#e6d5a9]">รูปแบบรายรับ</span>
                      {donationType === 'IN_KIND' && (
                        <span className="text-[10px] font-medium text-purple-600 dark:text-purple-300">
                          ไม่รวมในยอดเงินสด
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDonationType('CASH')}
                        className={`py-2 px-3 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                          donationType === 'CASH'
                            ? 'bg-emerald-700 text-[#fff8e6] border-[#ebd089]/80'
                            : 'bg-transparent text-[#6f5d3e] dark:text-[#c7bd9f] border-[#b68a38]/35'
                        }`}
                      >
                        เงินสด / โอน
                      </button>
                      <button
                        type="button"
                        onClick={() => setDonationType('IN_KIND')}
                        className={`py-2 px-3 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                          donationType === 'IN_KIND'
                            ? 'bg-purple-700 text-[#fff8e6] border-[#ebd089]/80'
                            : 'bg-transparent text-[#6f5d3e] dark:text-[#c7bd9f] border-[#b68a38]/35'
                        }`}
                      >
                        สิ่งของ / จ่ายให้
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">
                    {formData.type === 'INCOME' && donationType === 'IN_KIND'
                      ? 'มูลค่าประเมินสิ่งของ / ยอดชำระให้ (บาท)'
                      : 'จำนวนเงิน (บาท)'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    placeholder="0.00"
                    className={`field-input py-4 text-3xl font-bold text-center tabular-nums ${
                      formData.type === 'INCOME' && donationType === 'IN_KIND'
                        ? 'text-purple-600 dark:text-purple-300'
                        : ''
                    }`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">หมวดหมู่</label>
                    <select
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      className="field-input px-3.5 py-2.5 text-sm"
                    >
                      <option value="">เลือกหมวดหมู่...</option>
                      {categories
                        .filter((c) => c.type === formData.type)
                        .map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">วันที่</label>
                    <input
                      type="date"
                      value={formData.transaction_date}
                      onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })}
                      required
                      className="field-input px-3.5 py-2.5 text-sm [color-scheme:light_dark]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">หมายเหตุ</label>
                  <input
                    type="text"
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    placeholder="ระบุรายละเอียดเพิ่มเติม (ถ้ามี)..."
                    className="field-input px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">หลักฐานการทำรายการ</label>
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    ref={cameraInputRef}
                    onChange={handleImageChange}
                  />

                  {!imagePreview ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current.click()}
                        className="surface-inset py-6 flex flex-col items-center justify-center gap-1.5 border-dashed hover:border-[#e5c16c] transition-colors cursor-pointer text-[#705e3f] dark:text-[#d5c599]"
                      >
                        <Upload size={18} strokeWidth={1.6} />
                        <span className="text-xs font-medium">อัปโหลดสลิป</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current.click()}
                        className="surface-inset py-6 flex flex-col items-center justify-center gap-1.5 border-dashed hover:border-[#e5c16c] transition-colors cursor-pointer text-[#705e3f] dark:text-[#d5c599]"
                      >
                        <Camera size={18} strokeWidth={1.6} />
                        <span className="text-xs font-medium">ถ่ายรูป</span>
                      </button>
                    </div>
                  ) : (
                    <div className="relative w-full h-44 rounded-xl overflow-hidden border border-[#d8b15e]/55">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImagePreview(null)}
                        className="btn-danger absolute top-2.5 right-2.5 px-3 py-1.5 text-xs inline-flex items-center gap-1.5 shadow-md"
                      >
                        <Trash2 size={13} />
                        <span>ลบรูป</span>
                      </button>
                    </div>
                  )}
                </div>

                <button type="submit" disabled={isSubmittingTx} className="btn-primary w-full py-3 text-sm">
                  {isSubmittingTx ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </form>
            </OrnateFrame>
          </div>
        </div>
      )}

      {/* 2. Category Form Modal */}
      {isCategoryFormOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#040812]/75 backdrop-blur-sm animate-fade-in"
          onClick={() => closeOverlay('categoryForm', () => setIsCategoryFormOpen(false))}
        >
          <div className="w-[94vw] sm:w-full max-w-md animate-zoom-in" onClick={(e) => e.stopPropagation()}>
            <OrnateFrame cornerSize={24}>
              <div className="flex justify-between items-center px-6 py-5 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25">
                <h3 className="font-serif text-xl font-bold text-gold tracking-tight">
                  {categoryFormData.id ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
                </h3>
                <button
                  type="button"
                  onClick={() => closeOverlay('categoryForm', () => setIsCategoryFormOpen(false))}
                  className="btn-ghost p-2"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCategorySubmit} className="p-6 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">ชื่อหมวดหมู่</label>
                  <input
                    type="text"
                    value={categoryFormData.name}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                    placeholder="เช่น ค่าอาหาร, ถุงถวาย"
                    required
                    className="field-input px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">ประเภท</label>
                  <div className="surface-inset grid grid-cols-2 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setCategoryFormData({ ...categoryFormData, type: 'INCOME' })}
                      className={`py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        categoryFormData.type === 'INCOME'
                          ? 'bg-emerald-700 text-[#fff8e6] border border-[#ebd089]/80'
                          : 'text-[#6f5d3e] dark:text-[#c7bd9f]'
                      }`}
                    >
                      รายรับ
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryFormData({ ...categoryFormData, type: 'EXPENSE' })}
                      className={`py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        categoryFormData.type === 'EXPENSE'
                          ? 'bg-rose-800 text-[#fff8e6] border border-[#ebd089]/80'
                          : 'text-[#6f5d3e] dark:text-[#c7bd9f]'
                      }`}
                    >
                      รายจ่าย
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">สีประจำหมวดหมู่</label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_COLORS.map((color) => {
                      const selected = categoryFormData.color === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setCategoryFormData({ ...categoryFormData, color })}
                          className={`w-8 h-8 rounded-full transition-all cursor-pointer ${
                            selected ? 'ring-2 ring-offset-2 ring-[#f2d68d] dark:ring-offset-[#1b1a16] scale-110' : 'opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: color }}
                          aria-label={`สี ${color}`}
                        />
                      );
                    })}
                  </div>
                </div>

                <button type="submit" disabled={isSubmittingCat} className="btn-primary w-full py-3 text-sm mt-2">
                  {isSubmittingCat ? 'กำลังบันทึก...' : categoryFormData.id ? 'บันทึกการแก้ไข' : 'เพิ่มหมวดหมู่'}
                </button>
              </form>
            </OrnateFrame>
          </div>
        </div>
      )}

      {/* 3. Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#040812]/78 backdrop-blur-sm animate-fade-in"
          onClick={() => closeOverlay('delete', () => setDeleteModal((prev) => ({ ...prev, isOpen: false })))}
        >
          <div className="w-[92vw] sm:w-full max-w-sm animate-zoom-in" onClick={(e) => e.stopPropagation()}>
            <OrnateFrame className="p-6 text-center" cornerSize={22}>
              <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-rose-500 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={22} strokeWidth={1.75} />
              </div>
              <h3 className="font-serif text-xl font-bold text-gold mb-1.5">{deleteModal.title}</h3>
              <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] leading-relaxed mb-6">{deleteModal.message}</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => closeOverlay('delete', () => setDeleteModal((prev) => ({ ...prev, isOpen: false })))}
                  className="btn-secondary py-2.5 text-sm"
                >
                  ยกเลิก
                </button>
                <button type="button" onClick={confirmDelete} disabled={isDeleting} className="btn-danger py-2.5 text-sm">
                  {isDeleting ? 'กำลังลบ...' : 'ลบ'}
                </button>
              </div>
            </OrnateFrame>
          </div>
        </div>
      )}

      {/* 4. Image Lightbox Modal */}
      {isImageModalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-[#040812]/90 backdrop-blur-md animate-fade-in"
          onClick={handleCloseImageModal}
        >
          <div className="relative flex items-center justify-center max-w-5xl w-full animate-zoom-in" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={handleCloseImageModal}
              className="fixed top-5 right-5 z-[120] btn-secondary w-10 h-10 rounded-full flex items-center justify-center"
              aria-label="ปิดรูปภาพ"
            >
              <X size={20} />
            </button>
            <img
              src={viewImageUrl}
              alt="Full View"
              className="max-w-full max-h-[88vh] object-contain rounded-2xl border-2 border-[#d8b15e]/65 shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* 5. Success Modal with Jesus Blessing Image */}
      {successModal.isOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#040812]/72 backdrop-blur-sm animate-fade-in"
          onClick={() => setSuccessModal((prev) => ({ ...prev, isOpen: false }))}
        >
          <div
            className="relative w-[92vw] sm:w-full max-w-[360px] flex flex-col items-center animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative z-10 w-[210px] sm:w-[235px] -mb-9 pointer-events-none drop-shadow-[0_12px_28px_rgba(216,177,94,0.35)]">
              <img src="/jesus.png" alt="Jesus Blessing" className="w-full h-auto object-contain" />
            </div>

            <OrnateFrame className="w-full px-6 pt-12 pb-7 text-center relative z-20" cornerSize={22}>
              <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-500 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 size={20} strokeWidth={2} />
              </div>
              <h3 className="font-serif text-xl font-bold text-gold mb-1">{successModal.title}</h3>
              <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] leading-relaxed">{successModal.message}</p>
              <div className="gold-progress-track absolute bottom-0 left-0 right-0 h-1 border-0 overflow-hidden">
                <div
                  className="gold-progress-fill h-full w-full origin-left"
                  style={{ animation: 'progress-shrink 2.5s linear forwards' }}
                />
              </div>
            </OrnateFrame>
          </div>
        </div>
      )}

      {/* 6. Notification Settings Modal */}
      <NotificationSettingsModal
        isOpen={isNotifModalOpen}
        onClose={() => closeOverlay('notif', () => setIsNotifModalOpen(false))}
        transactions={transactions}
        fmt={fmt}
        showSuccess={showSuccess}
      />
    </div>
  );
}

export default App;
