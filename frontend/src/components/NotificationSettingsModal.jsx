import { useState, useEffect } from 'react';
import { X, Bell, Send, CheckCircle2, Copy, AlertCircle, MessageSquare, Lock, Unlock } from 'lucide-react';
import { getNotificationSettings, saveNotificationSettings, sendTestNotification, sendMonthlySummaryNotification } from '../services/notificationService';
import { OrnateFrame } from './CathedralDecor';

export default function NotificationSettingsModal({ isOpen, onClose, transactions = [], fmt, showSuccess }) {
  const [settings, setSettings] = useState(getNotificationSettings());
  const [isUrlLocked, setIsUrlLocked] = useState(true);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [isSendingSummary, setIsSendingSummary] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });

  useEffect(() => {
    if (isOpen) {
      setSettings(getNotificationSettings());
      setIsUrlLocked(true);
      setStatusMsg({ text: '', isError: false });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    saveNotificationSettings(settings);
    if (showSuccess) showSuccess('บันทึกสำเร็จ', 'บันทึกการตั้งค่าการแจ้งเตือน LINE เรียบร้อยแล้ว');
    onClose();
  };

  const handleTest = async () => {
    setIsSendingTest(true);
    setStatusMsg({ text: 'กำลังส่งข้อความทดสอบ...', isError: false });
    saveNotificationSettings(settings);
    try {
      const res = await sendTestNotification();
      if (res.line) {
        setStatusMsg({ text: 'ส่งข้อความทดสอบเข้า LINE สำเร็จแล้ว', isError: false });
      } else {
        setStatusMsg({ text: 'กรุณาตรวจสอบ Webhook URL ที่ตั้งไว้', isError: true });
      }
    } catch (err) {
      setStatusMsg({ text: 'เกิดข้อผิดพลาดในการส่งข้อความ: ' + err.message, isError: true });
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleSendMonthlySummary = async () => {
    setIsSendingSummary(true);
    setStatusMsg({ text: 'กำลังส่งรายงานสรุปประจำเดือน...', isError: false });
    saveNotificationSettings(settings);
    try {
      const now = new Date();
      const res = await sendMonthlySummaryNotification(now.getFullYear(), now.getMonth() + 1, transactions, fmt);
      if (res.line) {
        setStatusMsg({ text: 'ส่งรายงานสรุปประจำเดือนเข้า LINE สำเร็จแล้ว', isError: false });
      } else {
        setStatusMsg({ text: 'กรุณาตั้งค่า LINE Webhook ก่อนส่งรายงาน', isError: true });
      }
    } catch (err) {
      setStatusMsg({ text: 'เกิดข้อผิดพลาด: ' + err.message, isError: true });
    } finally {
      setIsSendingSummary(false);
    }
  };

  const gasTemplateCode = `// Google Apps Script สำหรับส่งเข้า LINE ผ่าน Messaging API (ฟรี 100%)
function doPost(e) {
  var ACCESS_TOKEN = "ใส่_CHANNEL_ACCESS_TOKEN_ที่นี่";
  var TARGET_ID = "ใส่_GROUP_ID_หรือ_USER_ID_ที่นี่";

  var data = JSON.parse(e.postData.contents);
  var message = data.message;

  var url = "https://api.line.me/v2/bot/message/push";
  var payload = {
    "to": TARGET_ID,
    "messages": [{ "type": "text", "text": message }]
  };

  UrlFetchApp.fetch(url, {
    "method": "post",
    "headers": {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + ACCESS_TOKEN
    },
    "payload": JSON.stringify(payload)
  });

  return ContentService.createTextOutput("OK");
}`;

  const copyScript = () => {
    navigator.clipboard.writeText(gasTemplateCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#040812]/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div className="w-[95vw] sm:w-full max-w-xl animate-zoom-in" onClick={(e) => e.stopPropagation()}>
        <OrnateFrame className="flex flex-col max-h-[90vh]" cornerSize={26}>
          <div className="flex justify-between items-center px-6 py-5 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#d8b15e]/15 border border-[#d8b15e]/45 flex items-center justify-center text-[#8c6422] dark:text-[#f2d68d] shrink-0">
                <Bell size={17} strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-xl font-bold text-gold tracking-tight truncate">
                  การแจ้งเตือน LINE
                </h3>
                <p className="text-xs text-[#705e3f] dark:text-[#c7bd9f] truncate">
                  แจ้งเตือนรายการใหม่และส่งสรุปรายเดือนอัตโนมัติ
                </p>
              </div>
            </div>
            <button onClick={onClose} className="btn-ghost p-2 shrink-0" aria-label="ปิดหน้าต่าง">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
            {statusMsg.text && (
              <div
                className={`px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2.5 border animate-fade-in ${
                  statusMsg.isError
                    ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-400/35'
                    : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-400/35'
                }`}
              >
                {statusMsg.isError ? <AlertCircle size={15} className="shrink-0" /> : <CheckCircle2 size={15} className="shrink-0" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <div className="surface-inset px-4 py-3.5 flex items-center justify-between gap-4">
              <div>
                <span className="text-sm font-medium text-zinc-900 dark:text-[#FFF7DF] block">
                  เปิดใช้งานการแจ้งเตือน LINE
                </span>
                <span className="text-xs text-[#705e3f] dark:text-[#b5ac93]">
                  เปิดหรือปิดการส่งข้อความแจ้งเตือนทั้งหมด
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                  className="sr-only"
                />
                <div
                  className={`w-11 h-6 rounded-full transition-colors duration-200 relative border ${
                    settings.enabled
                      ? 'bg-emerald-700 border-[#ebd089]'
                      : 'bg-zinc-300 dark:bg-zinc-800 border-[#b68a38]/30'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-[#fff5d6] transition-transform duration-200 absolute top-[3px] shadow-sm ${
                      settings.enabled ? 'translate-x-[22px]' : 'translate-x-[3px]'
                    }`}
                  />
                </div>
              </label>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="eyebrow">Webhook URL</label>
                <button
                  type="button"
                  onClick={() => setIsUrlLocked(!isUrlLocked)}
                  className="btn-secondary px-2.5 py-1 text-[11px] inline-flex items-center gap-1.5 rounded-lg"
                >
                  {isUrlLocked ? <Lock size={11} /> : <Unlock size={11} />}
                  <span>{isUrlLocked ? 'ปลดล็อกเพื่อแก้ไข' : 'ล็อกป้องกัน'}</span>
                </button>
              </div>
              <input
                type="text"
                value={settings.line_webhook_url}
                readOnly={isUrlLocked}
                onChange={(e) => setSettings({ ...settings, line_webhook_url: e.target.value })}
                placeholder="https://script.google.com/macros/s/.../exec"
                className={`field-input px-3.5 py-2.5 text-xs font-mono ${isUrlLocked ? 'opacity-65 cursor-not-allowed' : ''}`}
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-[#705e3f] dark:text-[#b5ac93]">
                  เทมเพลต Google Apps Script สำหรับเชื่อมต่อ LINE
                </span>
                <button
                  type="button"
                  onClick={copyScript}
                  className="text-[11px] font-medium text-[#9b7631] dark:text-[#f0d38b] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedScript ? <CheckCircle2 size={12} /> : <Copy size={12} />}
                  <span>{copiedScript ? 'คัดลอกแล้ว' : 'คัดลอกโค้ด'}</span>
                </button>
              </div>
            </div>

            <div className="surface-inset px-4 py-3.5">
              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-zinc-900 dark:text-[#FFF7DF] block">
                    แจ้งเตือนทุกรายการที่บันทึก
                  </span>
                  <span className="text-xs text-[#705e3f] dark:text-[#b5ac93]">
                    ส่งข้อความทันทีเมื่อเพิ่มหรือแก้ไขรายรับ-รายจ่าย
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notify_all}
                  onChange={(e) => setSettings({ ...settings, notify_all: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#169168] shrink-0"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleTest}
                disabled={isSendingTest}
                className="btn-secondary py-2.5 px-4 text-xs inline-flex items-center justify-center gap-2"
              >
                <Send size={13} strokeWidth={1.75} />
                <span>{isSendingTest ? 'กำลังทดสอบ...' : 'ทดสอบส่งข้อความ'}</span>
              </button>
              <button
                type="button"
                onClick={handleSendMonthlySummary}
                disabled={isSendingSummary}
                className="btn-secondary py-2.5 px-4 text-xs inline-flex items-center justify-center gap-2"
              >
                <MessageSquare size={13} strokeWidth={1.75} />
                <span>{isSendingSummary ? 'กำลังส่ง...' : 'ส่งสรุปประจำเดือนนี้'}</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#b68a38]/25 dark:border-[#d8b15e]/20 flex justify-end gap-2">
              <button type="button" onClick={onClose} className="btn-secondary px-5 py-2.5 text-sm">
                ยกเลิก
              </button>
              <button type="submit" className="btn-primary px-6 py-2.5 text-sm">
                บันทึกการตั้งค่า
              </button>
            </div>
          </form>
        </OrnateFrame>
      </div>
    </div>
  );
}
