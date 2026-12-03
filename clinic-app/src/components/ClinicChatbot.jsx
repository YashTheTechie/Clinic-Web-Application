import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../context/AuthContext';
import { printPrescriptionSheet } from '../utils/printPrescription';

const styles = {
  floatingBtn: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    width: '58px',
    height: '58px',
    borderRadius: '50%',
    background: '#1a6b4a',
    color: 'white',
    border: 'none',
    boxShadow: '0 8px 24px rgba(26, 107, 74, 0.35)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1200,
    transition: 'transform 0.2s ease',
  },
  chatWindow: {
    position: 'fixed',
    bottom: '94px',
    right: '24px',
    width: '400px',
    maxWidth: 'calc(100vw - 32px)',
    height: '580px',
    maxHeight: 'calc(100vh - 120px)',
    background: 'white',
    borderRadius: '20px',
    boxShadow: '0 16px 48px rgba(0, 0, 0, 0.16)',
    border: '1px solid #e5ece8',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    zIndex: 1200,
    fontFamily: 'Plus Jakarta Sans, sans-serif',
  },
  header: {
    background: '#1a6b4a',
    color: 'white',
    padding: '15px 18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  botAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.16)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerTitle: { fontSize: '15px', fontWeight: '700', lineHeight: '1.2' },
  headerSub: {
    fontSize: '11.5px',
    color: '#c2e5d3',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    marginTop: '2px',
  },
  onlineDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: '#4ade80',
    display: 'inline-block',
  },
  headerActions: { display: 'flex', alignItems: 'center', gap: '6px' },
  menuBtn: {
    background: 'rgba(255,255,255,0.14)',
    border: 'none',
    color: 'white',
    fontSize: '11px',
    fontWeight: '600',
    padding: '5px 9px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesArea: {
    flex: 1,
    padding: '16px',
    overflowY: 'auto',
    background: '#f9fafb',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  botBubble: {
    alignSelf: 'flex-start',
    maxWidth: '90%',
    background: 'white',
    border: '1px solid #e6ede9',
    borderRadius: '16px 16px 16px 4px',
    padding: '12px 14px',
    fontSize: '13.5px',
    lineHeight: '1.6',
    color: '#1f2937',
    boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
    whiteSpace: 'pre-line',
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '82%',
    background: '#1a6b4a',
    color: 'white',
    borderRadius: '16px 16px 4px 16px',
    padding: '10px 14px',
    fontSize: '13.5px',
    lineHeight: '1.5',
  },
  optionsWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginTop: '10px',
  },
  optionChip: (variant = 'default') => ({
    padding: '6px 11px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
    border:
      variant === 'danger'
        ? '1px solid #fecaca'
        : variant === 'primary'
        ? '1px solid #1a6b4a'
        : '1px solid #bfe3cf',
    background:
      variant === 'danger'
        ? '#fef2f2'
        : variant === 'primary'
        ? '#1a6b4a'
        : '#f0faf5',
    color:
      variant === 'danger'
        ? '#b91c1c'
        : variant === 'primary'
        ? 'white'
        : '#1a6b4a',
  }),
  infoCardBtn: {
    width: '100%',
    textAlign: 'left',
    padding: '9px 11px',
    marginTop: '6px',
    borderRadius: '10px',
    border: '1px solid #d4eddf',
    background: '#f7fcf9',
    cursor: 'pointer',
    fontFamily: 'inherit',
    display: 'block',
  },
  quickChips: {
    padding: '9px 12px',
    background: 'white',
    borderTop: '1px solid #f0f0f0',
    display: 'flex',
    gap: '6px',
    overflowX: 'auto',
    flexShrink: 0,
  },
  chip: {
    padding: '6px 11px',
    borderRadius: '99px',
    border: '1px solid #d4eddf',
    background: '#f0faf5',
    color: '#1a6b4a',
    fontSize: '11.5px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  inputRow: {
    padding: '11px 14px',
    background: 'white',
    borderTop: '1px solid #ececec',
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    border: '1.5px solid #e0e0e0',
    borderRadius: '99px',
    fontSize: '13.5px',
    fontFamily: 'inherit',
    outline: 'none',
  },
  sendBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    background: '#1a6b4a',
    color: 'white',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
  },
};

const SERVICE_CATALOG = [
  {
    name: 'Skin & Hair Disorders',
    desc: 'Acne, eczema, psoriasis, alopecia, and chronic hair fall.',
  },
  {
    name: 'Respiratory & Allergy',
    desc: 'Asthma, allergic rhinitis, sinusitis, and recurrent cold/cough.',
  },
  {
    name: 'Digestive Health',
    desc: 'Acidity, GERD, IBS, gastritis, and metabolic imbalances.',
  },
  {
    name: 'Joint & Migraine Care',
    desc: 'Arthritis, cervical/lumbar spondylosis, sciatica, and migraines.',
  },
  {
    name: 'Pediatric & Women Care',
    desc: 'Child immunity, PCOS/PCOD, thyroid support, and hormonal care.',
  },
  {
    name: 'General Consultation',
    desc: 'Comprehensive constitutional evaluation with Dr. Priyanka Singh.',
  },
];

const CANCEL_REASONS = [
  'Schedule conflict',
  'Feeling better now',
  'Need a different date',
  'Personal emergency',
];

const QUICK_PROMPTS = [
  'All services',
  'Live slots',
  'Book appointment',
  'Reschedule',
  'Cancel',
  'My appointments',
  'MediVault & PDF',
  'Timings & Doctor',
];

const getLocalISODate = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildWelcomeMessage = () => ({
  id: `welcome-${Date.now()}`,
  sender: 'bot',
  text:
    'Welcome to HomeoEase Smart Care Assistant!\n' +
    'Choose any service or automated action below:',
  options: [
    { label: 'All Clinic Services', value: 'All services', variant: 'primary' },
    { label: 'Live Slot Availability', value: 'Live slots' },
    { label: 'Book Appointment', value: 'Book appointment' },
    { label: 'Reschedule', value: 'Reschedule' },
    { label: 'Cancel Booking', value: 'Cancel' },
    { label: 'My Appointments & PDF', value: 'My appointments' },
    { label: 'MediVault Locker', value: 'MediVault & PDF' },
    { label: 'Timings & Doctor Info', value: 'Timings & Doctor' },
  ],
});

const ClinicChatbot = () => {
  const navigate = useNavigate();
  const { patient } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([buildWelcomeMessage()]);

  // Multi-step conversational state machine
  // flow: null | { type: 'book' | 'cancel' | 'reschedule', step: string, data: object }
  const [flow, setFlow] = useState(null);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, typing, isOpen]);

  const appendBot = (msgObj) => {
    setMessages((prev) => [
      ...prev,
      { id: `b-${Date.now()}-${Math.random()}`, sender: 'bot', ...msgObj },
    ]);
  };

  const resetConversation = () => {
    setFlow(null);
    setMessages([buildWelcomeMessage()]);
  };

  const fetchOpenSlots = async (dateStr) => {
    const res = await axiosInstance.get(`/appointments/availability?date=${dateStr}`);
    return res.data;
  };

  const parseDateInput = (text) => {
    const t = text.toLowerCase().trim();
    if (t === 'today') return getLocalISODate(0);
    if (t === 'tomorrow') return getLocalISODate(1);
    const match = t.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    return match ? match[1] : null;
  };

  const ensureLoggedIn = () => {
    const token = localStorage.getItem('token') || localStorage.getItem('patientToken');
    if (!token && !patient) {
      appendBot({
        text: 'Please log in to your patient account first so I can access your records and manage appointments automatically.',
        navAction: { label: 'Login to Patient Account', path: '/login' },
      });
      return false;
    }
    return true;
  };

  // ========================
  // WORKFLOW 1: BOOKING FLOW
  // ========================
  const startBookingFlow = (preselectedService = null, preselectedDate = null, preselectedSlot = null) => {
    if (!ensureLoggedIn()) return;

    const baseData = {
      name: patient?.fullName || '',
      email: patient?.email || '',
      phone: patient?.phone || '',
    };

    // Case A: User clicked "Book [Slot]" directly from Live Slot Availability
    if (preselectedDate && preselectedSlot) {
      setFlow({
        type: 'book',
        step: 'service',
        data: { ...baseData, date: preselectedDate, slot: preselectedSlot },
      });
      appendBot({
        text: `Great! Holding ${preselectedDate} at ${preselectedSlot}.\nNow select the service you are booking for:`,
        options: [
          ...SERVICE_CATALOG.map((s) => ({ label: s.name, value: s.name })),
          { label: 'Abort Booking', value: 'abort_flow', variant: 'danger' },
        ],
      });
      return;
    }

    // Case B: User clicked "Book This Service" from Services Catalog
    if (preselectedService) {
      setFlow({
        type: 'book',
        step: 'date',
        data: { ...baseData, service: preselectedService },
      });
      appendBot({
        text: `Service: ${preselectedService}\n\nChoose your preferred date (or enter YYYY-MM-DD):`,
        options: [
          { label: `Today (${getLocalISODate(0)})`, value: getLocalISODate(0) },
          { label: `Tomorrow (${getLocalISODate(1)})`, value: getLocalISODate(1) },
          { label: 'Abort', value: 'abort_flow', variant: 'danger' },
        ],
      });
      return;
    }

    // Case C: Standard Step 1
    setFlow({ type: 'book', step: 'service', data: baseData });
    appendBot({
      text: 'Let’s book your appointment! Step 1 of 5:\nSelect the health concern or service you need:',
      options: [
        ...SERVICE_CATALOG.map((s) => ({ label: s.name, value: s.name })),
        { label: 'Abort Booking', value: 'abort_flow', variant: 'danger' },
      ],
    });
  };

  const handleBookingStep = async (userText) => {
    const { step, data } = flow;

    if (step === 'service') {
      const nextData = { ...data, service: userText };
      // If date & slot were already preselected from Live Slots, skip straight to ageGender
      if (nextData.date && nextData.slot) {
        setFlow({ type: 'book', step: 'ageGender', data: nextData });
        appendBot({
          text:
            `Service: ${userText}\nSchedule: ${nextData.date} at ${nextData.slot}\n\n` +
            'Enter your Age and Gender (for example: "28 Male" or "34 Female"):',
          options: [{ label: 'Abort', value: 'abort_flow', variant: 'danger' }],
        });
        return;
      }

      setFlow({ type: 'book', step: 'date', data: nextData });
      appendBot({
        text: `Service: ${userText}\n\nStep 2 of 5: Choose your preferred date (or enter YYYY-MM-DD):`,
        options: [
          { label: `Today (${getLocalISODate(0)})`, value: getLocalISODate(0) },
          { label: `Tomorrow (${getLocalISODate(1)})`, value: getLocalISODate(1) },
          { label: 'Abort', value: 'abort_flow', variant: 'danger' },
        ],
      });
      return;
    }

    if (step === 'date') {
      const chosenDate = parseDateInput(userText);
      if (!chosenDate) {
        appendBot({
          text: 'Please enter a valid date in YYYY-MM-DD format (e.g. 2026-12-05) or tap Today / Tomorrow:',
          options: [
            { label: `Today (${getLocalISODate(0)})`, value: getLocalISODate(0) },
            { label: `Tomorrow (${getLocalISODate(1)})`, value: getLocalISODate(1) },
            { label: 'Abort', value: 'abort_flow', variant: 'danger' },
          ],
        });
        return;
      }

      if (chosenDate < getLocalISODate(0)) {
        appendBot({ text: 'That date is in the past. Please choose today or a future date (YYYY-MM-DD).' });
        return;
      }

      const avail = await fetchOpenSlots(chosenDate);
      if (avail.isClosed) {
        appendBot({
          text: `${avail.reason} Please pick another date (Monday – Saturday):`,
          options: [
            { label: `Tomorrow (${getLocalISODate(1)})`, value: getLocalISODate(1) },
            { label: 'Abort', value: 'abort_flow', variant: 'danger' },
          ],
        });
        return;
      }

      const openSlots = (avail.slots || []).filter((s) => !s.isFull);
      if (openSlots.length === 0) {
        appendBot({
          text: `All slots are full on ${chosenDate}. Please enter a different date (YYYY-MM-DD):`,
        });
        return;
      }

      setFlow({ type: 'book', step: 'slot', data: { ...data, date: chosenDate } });
      appendBot({
        text: `Step 3 of 5: Select an available time slot for ${chosenDate}:`,
        options: [
          ...openSlots.map((s) => ({
            label: `${s.slot} (${s.available} left)`,
            value: s.slot,
          })),
          { label: 'Abort', value: 'abort_flow', variant: 'danger' },
        ],
      });
      return;
    }

    if (step === 'slot') {
      const nextData = { ...data, slot: userText };
      setFlow({ type: 'book', step: 'ageGender', data: nextData });
      appendBot({
        text:
          `Slot selected: ${userText}\n\n` +
          'Step 4 of 5: Enter your Age and Gender (for example: "28 Male" or "34 Female"):',
        options: [{ label: 'Abort', value: 'abort_flow', variant: 'danger' }],
      });
      return;
    }

    if (step === 'ageGender') {
      const ageMatch = userText.match(/\b(\d{1,3})\b/);
      const lower = userText.toLowerCase();
      let gender = 'Other';
      if (lower.includes('female') || lower.includes('woman') || lower.includes('girl')) {
        gender = 'Female';
      } else if (lower.includes('male') || lower.includes('man') || lower.includes('boy')) {
        gender = 'Male';
      }

      if (!ageMatch) {
        appendBot({ text: 'Please include your age as a number (e.g. "29 Male" or "42 Female"):' });
        return;
      }

      const nextData = { ...data, age: Number(ageMatch[1]), gender };
      setFlow({ type: 'book', step: 'issue', data: nextData });
      appendBot({
        text:
          'Step 5 of 5: Briefly describe your symptoms and how long you have had them\n' +
          '(e.g. "Recurring sinus allergy for 3 months"):',
        options: [{ label: 'Abort', value: 'abort_flow', variant: 'danger' }],
      });
      return;
    }

    if (step === 'issue') {
      const nextData = {
        ...data,
        issue: userText,
        duration: 'Reported via Assistant',
        name: data.name || patient?.fullName || 'Patient',
        email: data.email || patient?.email || 'patient@homeoease.com',
        phone: data.phone || patient?.phone || '9999999999',
      };
      setFlow({ type: 'book', step: 'confirm', data: nextData });
      appendBot({
        text:
          'Please confirm your appointment details:\n\n' +
          `• Patient: ${nextData.name} (${nextData.age} yrs, ${nextData.gender})\n` +
          `• Service: ${nextData.service}\n` +
          `• Date & Slot: ${nextData.date} at ${nextData.slot}\n` +
          `• Symptoms: ${nextData.issue}`,
        options: [
          { label: 'Confirm & Book Now', value: 'confirm_booking', variant: 'primary' },
          { label: 'Cancel', value: 'abort_flow', variant: 'danger' },
        ],
      });
      return;
    }

    if (step === 'confirm') {
      if (userText === 'confirm_booking' || userText.toLowerCase().includes('confirm') || userText.toLowerCase() === 'yes') {
        try {
          const res = await axiosInstance.post('/appointments/book', data);
          const created = res.data.appointment;
          setFlow(null);
          appendBot({
            text:
              `Appointment Booked Successfully!\n\n` +
              `• Reference ID: ${created._id.slice(-8).toUpperCase()}\n` +
              `• Service: ${created.service}\n` +
              `• Schedule: ${created.date} at ${created.slot}`,
            navAction: { label: 'View Appointment Details', path: `/my-appointments/${created._id}` },
          });
        } catch (err) {
          setFlow(null);
          appendBot({
            text: `Booking could not be completed: ${err.response?.data?.message || 'Please try again.'}`,
            options: [{ label: 'Try Booking Again', value: 'Book appointment' }],
          });
        }
      } else {
        setFlow(null);
        appendBot({ text: 'Booking discarded. How else can I assist you?' });
      }
    }
  };

  // =============================
  // WORKFLOW 2: CANCELLATION FLOW
  // =============================
  const startCancelFlow = async () => {
    if (!ensureLoggedIn()) return;
    try {
      const res = await axiosInstance.get('/appointments/my');
      const todayStr = getLocalISODate(0);
      const upcoming = (res.data || []).filter(
        (a) => a.status?.toLowerCase() === 'pending' && a.date >= todayStr
      );

      if (upcoming.length === 0) {
        appendBot({
          text: 'You have no upcoming pending appointments eligible for cancellation.',
          options: [{ label: 'Book New Appointment', value: 'Book appointment', variant: 'primary' }],
        });
        return;
      }

      setFlow({ type: 'cancel', step: 'select', data: { appointments: upcoming } });
      appendBot({
        text: 'Select the upcoming appointment you want to cancel:',
        appointmentChoices: upcoming,
        options: [{ label: 'Keep All Appointments', value: 'abort_flow' }],
      });
    } catch (err) {
      appendBot({ text: 'Could not load your appointments right now. Please try again.' });
    }
  };

  const handleCancelStep = async (userText) => {
    const { step, data } = flow;

    if (step === 'select') {
      const chosen = data.appointments.find((a) => a._id === userText);
      if (!chosen) {
        appendBot({ text: 'Please tap one of the appointment cards above to select it.' });
        return;
      }
      setFlow({ type: 'cancel', step: 'reason', data: { selected: chosen } });
      appendBot({
        text: `Selected: ${chosen.service} on ${chosen.date} at ${chosen.slot}.\n\nPlease select or type your reason for cancellation:`,
        options: [
          ...CANCEL_REASONS.map((r) => ({ label: r, value: r })),
          { label: 'Abort', value: 'abort_flow' },
        ],
      });
      return;
    }

    if (step === 'reason') {
      try {
        await axiosInstance.patch(`/appointments/${data.selected._id}/cancel`, {
          reason: userText,
        });
        setFlow(null);
        appendBot({
          text:
            `Appointment Cancelled.\n\n` +
            `• Service: ${data.selected.service}\n` +
            `• Was scheduled: ${data.selected.date} at ${data.selected.slot}\n` +
            `• Reason: ${userText}`,
          options: [
            { label: 'Book Another Slot', value: 'Book appointment', variant: 'primary' },
            { label: 'My Appointments', value: 'My appointments' },
          ],
        });
      } catch (err) {
        setFlow(null);
        appendBot({
          text: `Cancellation failed: ${err.response?.data?.message || 'Please try again.'}`,
        });
      }
    }
  };

  // ===========================
  // WORKFLOW 3: RESCHEDULE FLOW
  // ===========================
  const startRescheduleFlow = async () => {
    if (!ensureLoggedIn()) return;
    try {
      const res = await axiosInstance.get('/appointments/my');
      const todayStr = getLocalISODate(0);
      const upcoming = (res.data || []).filter(
        (a) => a.status?.toLowerCase() === 'pending' && a.date >= todayStr
      );

      if (upcoming.length === 0) {
        appendBot({
          text: 'You have no upcoming pending appointments to reschedule.',
          options: [{ label: 'Book New Appointment', value: 'Book appointment', variant: 'primary' }],
        });
        return;
      }

      setFlow({ type: 'reschedule', step: 'select', data: { appointments: upcoming } });
      appendBot({
        text: 'Select the appointment you would like to reschedule:',
        appointmentChoices: upcoming,
        options: [{ label: 'Abort', value: 'abort_flow', variant: 'danger' }],
      });
    } catch (err) {
      appendBot({ text: 'Could not fetch your appointments right now.' });
    }
  };

  const handleRescheduleStep = async (userText) => {
    const { step, data } = flow;

    if (step === 'select') {
      const chosen = data.appointments.find((a) => a._id === userText);
      if (!chosen) {
        appendBot({ text: 'Please tap one of the appointment cards above to select it.' });
        return;
      }
      setFlow({ type: 'reschedule', step: 'date', data: { selected: chosen } });
      appendBot({
        text: `Rescheduling: ${chosen.service} (currently ${chosen.date} at ${chosen.slot}).\n\nChoose the new date (or type YYYY-MM-DD):`,
        options: [
          { label: `Today (${getLocalISODate(0)})`, value: getLocalISODate(0) },
          { label: `Tomorrow (${getLocalISODate(1)})`, value: getLocalISODate(1) },
          { label: 'Abort', value: 'abort_flow', variant: 'danger' },
        ],
      });
      return;
    }

    if (step === 'date') {
      const newDate = parseDateInput(userText);
      if (!newDate) {
        appendBot({ text: 'Please enter a valid date in YYYY-MM-DD format or tap Today / Tomorrow.' });
        return;
      }
      if (newDate < getLocalISODate(0)) {
        appendBot({ text: 'Please pick today or a future date.' });
        return;
      }

      const avail = await fetchOpenSlots(newDate);
      if (avail.isClosed) {
        appendBot({ text: `${avail.reason} Please select Monday through Saturday.` });
        return;
      }

      const openSlots = (avail.slots || []).filter((s) => !s.isFull);
      if (openSlots.length === 0) {
        appendBot({ text: `No open slots left on ${newDate}. Please pick another date.` });
        return;
      }

      setFlow({ type: 'reschedule', step: 'slot', data: { ...data, newDate } });
      appendBot({
        text: `Select your new time slot on ${newDate}:`,
        options: [
          ...openSlots.map((s) => ({
            label: `${s.slot} (${s.available} left)`,
            value: s.slot,
          })),
          { label: 'Abort', value: 'abort_flow', variant: 'danger' },
        ],
      });
      return;
    }

    if (step === 'slot') {
      try {
        await axiosInstance.patch(`/appointments/${data.selected._id}/reschedule`, {
          date: data.newDate,
          slot: userText,
        });
        setFlow(null);
        appendBot({
          text:
            `Appointment Rescheduled!\n\n` +
            `• Service: ${data.selected.service}\n` +
            `• New Schedule: ${data.newDate} at ${userText}`,
          navAction: {
            label: 'View Updated Appointment',
            path: `/my-appointments/${data.selected._id}`,
          },
        });
      } catch (err) {
        setFlow(null);
        appendBot({
          text: `Reschedule failed: ${err.response?.data?.message || 'Slot may have just filled up.'}`,
        });
      }
    }
  };

  // ======================================
  // SINGLE-TURN INTENTS (SERVICES / SLOTS / MEDIVAULT / FAQ)
  // ======================================
  const showLiveSlotsForDate = async (targetDate) => {
    const label =
      targetDate === getLocalISODate(0)
        ? 'Today'
        : targetDate === getLocalISODate(1)
        ? 'Tomorrow'
        : targetDate;

    try {
      const avail = await fetchOpenSlots(targetDate);
      if (avail.isClosed) {
        appendBot({
          text: `${label} (${targetDate}): ${avail.reason}`,
          options: [
            { label: `Check Tomorrow (${getLocalISODate(1)})`, value: `slots_${getLocalISODate(1)}` },
            { label: 'All Services', value: 'All services' },
          ],
        });
        return;
      }

      const open = (avail.slots || []).filter((s) => !s.isFull);
      if (open.length === 0) {
        appendBot({
          text: `All slots are booked for ${label} (${targetDate}).`,
          options: [
            { label: `Check Tomorrow (${getLocalISODate(1)})`, value: `slots_${getLocalISODate(1)}` },
          ],
        });
        return;
      }

      appendBot({
        text:
          `Live Open Slots for ${label} (${targetDate}):\n` +
          `Tap any open slot below to book it directly, or switch dates:`,
        options: [
          ...open.map((s) => ({
            label: `${s.slot} (${s.available} left)`,
            value: `quickbook|${targetDate}|${s.slot}`,
          })),
          {
            label: targetDate === getLocalISODate(0) ? `Check Tomorrow` : `Check Today`,
            value: targetDate === getLocalISODate(0) ? `slots_${getLocalISODate(1)}` : `slots_${getLocalISODate(0)}`,
            variant: 'primary',
          },
        ],
      });
    } catch (err) {
      appendBot({ text: 'Unable to fetch live slots right now.' });
    }
  };

  const handleGeneralIntent = async (rawQuery) => {
    const q = rawQuery.toLowerCase().trim();

    // Direct quick-book trigger from slot chip: quickbook|YYYY-MM-DD|10:00 AM
    if (rawQuery.startsWith('quickbook|')) {
      const [, datePart, slotPart] = rawQuery.split('|');
      startBookingFlow(null, datePart, slotPart);
      return;
    }

    // Direct service book trigger from service card: bookservice|Skin & Hair Disorders
    if (rawQuery.startsWith('bookservice|')) {
      const [, serviceName] = rawQuery.split('|');
      startBookingFlow(serviceName);
      return;
    }

    // Direct date slot check trigger: slots_YYYY-MM-DD
    if (rawQuery.startsWith('slots_')) {
      const targetDate = rawQuery.replace('slots_', '');
      await showLiveSlotsForDate(targetDate);
      return;
    }

    // 1. All Clinic Services & Treatments
    if (
      q.includes('service') ||
      q.includes('treat') ||
      q.includes('specialt') ||
      q.includes('skin') ||
      q.includes('hair') ||
      q.includes('allergy') ||
      q.includes('respiratory') ||
      q.includes('digestive') ||
      q.includes('joint') ||
      q.includes('migraine') ||
      q.includes('pediatric')
    ) {
      appendBot({
        text: 'HomeoEase Clinic Treatments & Specialties:\nTap any specialty below to book a consultation for it:',
        serviceCards: SERVICE_CATALOG,
        navAction: { label: 'View Detailed Services Page', path: '/services' },
      });
      return;
    }

    // 2. Cancel Appointment
    if (q.includes('cancel')) {
      await startCancelFlow();
      return;
    }

    // 3. Reschedule Appointment
    if (q.includes('reschedule') || q.includes('change date') || q.includes('change slot')) {
      await startRescheduleFlow();
      return;
    }

    // 4. Book Appointment
    if (q.includes('book') || q.includes('new appointment') || q.includes('schedule')) {
      startBookingFlow();
      return;
    }

    // 5. MediVault & Prescription PDFs
    if (q.includes('medivault') || q.includes('vault') || q.includes('report') || q.includes('upload') || q.includes('pdf')) {
      if (!ensureLoggedIn()) return;
      try {
        const res = await axiosInstance.get('/appointments/my');
        const list = res.data || [];
        const latestWithRx = list.find(
          (a) => (a.prescriptionMessages && a.prescriptionMessages.length > 0) || a.prescription
        );

        appendBot({
          text:
            'MediVault Health Locker:\n' +
            '• View all clinic prescriptions issued by Dr. Priyanka Singh\n' +
            '• Download printable clinic prescription PDFs\n' +
            '• Upload external lab reports, scans, and X-rays for your doctor to review',
          pdfAppt: latestWithRx || null,
          navAction: { label: 'Open MediVault Health Locker', path: '/medivault' },
        });
      } catch (err) {
        appendBot({
          text: 'Open MediVault to manage your lab reports and download clinic prescription PDFs.',
          navAction: { label: 'Open MediVault', path: '/medivault' },
        });
      }
      return;
    }

    // 6. My Appointments & Status
    if (q.includes('my appointment') || q.includes('upcoming') || q.includes('status') || q.includes('prescription') || q.includes('history')) {
      if (!ensureLoggedIn()) return;
      try {
        const res = await axiosInstance.get('/appointments/my');
        const list = res.data || [];
        if (list.length === 0) {
          appendBot({
            text: 'You have not booked any appointments yet.',
            options: [{ label: 'Book First Appointment', value: 'Book appointment', variant: 'primary' }],
          });
          return;
        }

        const latestWithRx = list.find(
          (a) => (a.prescriptionMessages && a.prescriptionMessages.length > 0) || a.prescription
        );

        const summaryLines = list.slice(0, 3).map(
          (a) => `• ${a.service} — ${a.date} (${a.slot}) [${a.status}]`
        );

        appendBot({
          text: `Your Recent Appointments:\n\n${summaryLines.join('\n')}`,
          pdfAppt: latestWithRx || null,
          options: [
            { label: 'Reschedule', value: 'Reschedule' },
            { label: 'Cancel', value: 'Cancel' },
          ],
          navAction: { label: 'Open My Appointments', path: '/my-appointments' },
        });
      } catch (err) {
        appendBot({ text: 'Could not retrieve your appointments right now.' });
      }
      return;
    }

    // 7. Live Slot Availability
    const explicitDate = parseDateInput(q);
    if (explicitDate || q.includes('slot') || q.includes('available') || q.includes('today') || q.includes('tomorrow')) {
      const targetDate = explicitDate || (q.includes('tomorrow') ? getLocalISODate(1) : getLocalISODate(0));
      await showLiveSlotsForDate(targetDate);
      return;
    }

    // 8. Timings, Address & Doctor Profile
    if (
      q.includes('time') ||
      q.includes('timing') ||
      q.includes('address') ||
      q.includes('location') ||
      q.includes('chembur') ||
      q.includes('contact') ||
      q.includes('doctor') ||
      q.includes('priyanka')
    ) {
      appendBot({
        text:
          'HomeoEase Clinic — Chembur Camp, Mumbai - 400074\n\n' +
          'Doctor: Dr. Priyanka Singh (BHMS, MD - Homeopathy)\n' +
          'Consultation Hours (Mon – Sat):\n' +
          '• Morning: 10:00 AM – 2:00 PM\n' +
          '• Evening: 6:30 PM – 9:00 PM\n' +
          '• Sunday: Closed\n\n' +
          'Phone: +91 98765 43210',
        options: [
          { label: 'Check Today’s Slots', value: 'Live slots', variant: 'primary' },
          { label: 'All Services', value: 'All services' },
        ],
        navAction: { label: 'About Doctor & Clinic', path: '/about' },
      });
      return;
    }

    // Default: Full Feature Overview Menu
    appendBot({
      text:
        'Here is everything I can do for you right inside this chat:\n' +
        '• Browse all 6 homeopathic specialties\n' +
        '• Check live open slots (with 3-per-slot capacity)\n' +
        '• Book, reschedule, or cancel appointments automatically\n' +
        '• View recent visits, open MediVault, or download Prescription PDFs',
      options: [
        { label: 'All Clinic Services', value: 'All services', variant: 'primary' },
        { label: 'Live Slot Availability', value: 'Live slots' },
        { label: 'Book Appointment', value: 'Book appointment' },
        { label: 'Reschedule / Cancel', value: 'Reschedule' },
        { label: 'MediVault & PDF', value: 'MediVault & PDF' },
      ],
    });
  };

  // Master message handler
  const handleSend = async (overrideValue, displayLabel) => {
    const rawValue = (overrideValue ?? input).trim();
    if (!rawValue || typing) return;

    const shownText = displayLabel || (rawValue === 'abort_flow' ? 'Cancel action' : rawValue);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: shownText },
    ]);
    setInput('');
    setTyping(true);

    try {
      if (rawValue === 'abort_flow') {
        setFlow(null);
        appendBot({
          text: 'Action cancelled. What would you like to explore next?',
          options: [
            { label: 'All Services', value: 'All services' },
            { label: 'Live Slots', value: 'Live slots' },
            { label: 'Book Appointment', value: 'Book appointment' },
          ],
        });
      } else if (flow?.type === 'book') {
        await handleBookingStep(rawValue);
      } else if (flow?.type === 'cancel') {
        await handleCancelStep(rawValue);
      } else if (flow?.type === 'reschedule') {
        await handleRescheduleStep(rawValue);
      } else {
        await handleGeneralIntent(rawValue);
      }
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div style={styles.chatWindow}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <div style={styles.botAvatar}>
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M2 14h2" />
                  <path d="M20 14h2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
                </svg>
              </div>
              <div>
                <div style={styles.headerTitle}>HomeoEase Smart Assistant</div>
                <div style={styles.headerSub}>
                  <span style={styles.onlineDot} /> Services, Slots & Automated Care
                </div>
              </div>
            </div>
            <div style={styles.headerActions}>
              <button style={styles.menuBtn} onClick={resetConversation} title="Main menu">
                Menu
              </button>
              <button
                style={styles.closeBtn}
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
              >
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={styles.messagesArea}>
            {messages.map((m) =>
              m.sender === 'user' ? (
                <div key={m.id} style={styles.userBubble}>
                  {m.text}
                </div>
              ) : (
                <div key={m.id} style={styles.botBubble}>
                  <div>{m.text}</div>

                  {/* Interactive Service Cards */}
                  {m.serviceCards && (
                    <div style={{ marginTop: '6px' }}>
                      {m.serviceCards.map((srv) => (
                        <button
                          key={srv.name}
                          style={styles.infoCardBtn}
                          onClick={() =>
                            handleSend(`bookservice|${srv.name}`, `Book: ${srv.name}`)
                          }
                        >
                          <div style={{ fontWeight: '700', color: '#1a6b4a', fontSize: '12.5px' }}>
                            {srv.name} →
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#555', marginTop: '2px' }}>
                            {srv.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Selectable Appointment Cards (for Cancel / Reschedule) */}
                  {m.appointmentChoices && (
                    <div style={{ marginTop: '6px' }}>
                      {m.appointmentChoices.map((appt) => (
                        <button
                          key={appt._id}
                          style={styles.infoCardBtn}
                          onClick={() =>
                            handleSend(appt._id, `${appt.service} (${appt.date} • ${appt.slot})`)
                          }
                        >
                          <div style={{ fontWeight: '700', color: '#1a6b4a', fontSize: '12.5px' }}>
                            {appt.service}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#555', marginTop: '2px' }}>
                            {appt.date} at {appt.slot} • ID: {appt._id.slice(-6).toUpperCase()}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Interactive Workflow Chips */}
                  {m.options && (
                    <div style={styles.optionsWrap}>
                      {m.options.map((opt) => (
                        <button
                          key={opt.label}
                          style={styles.optionChip(opt.variant)}
                          onClick={() => handleSend(opt.value, opt.label)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Direct Prescription PDF Print Action */}
                  {m.pdfAppt && (
                    <div style={styles.optionsWrap}>
                      <button
                        style={styles.optionChip('primary')}
                        onClick={() =>
                          printPrescriptionSheet({
                            patientName: m.pdfAppt.name,
                            age: m.pdfAppt.age,
                            gender: m.pdfAppt.gender,
                            phone: m.pdfAppt.phone,
                            service: m.pdfAppt.service,
                            date: m.pdfAppt.date,
                            slot: m.pdfAppt.slot,
                            appointmentId: m.pdfAppt._id,
                            messages: m.pdfAppt.prescriptionMessages || [],
                            legacyText: m.pdfAppt.prescription || '',
                          })
                        }
                      >
                        Download Latest Prescription PDF
                      </button>
                    </div>
                  )}

                  {/* Optional Navigation Link */}
                  {m.navAction && (
                    <div style={styles.optionsWrap}>
                      <button
                        style={styles.optionChip('default')}
                        onClick={() => {
                          setIsOpen(false);
                          navigate(m.navAction.path);
                        }}
                      >
                        {m.navAction.label} →
                      </button>
                    </div>
                  )}
                </div>
              )
            )}
            {typing && (
              <div style={{ ...styles.botBubble, color: '#6b7280', fontStyle: 'italic' }}>
                Checking clinic records...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Action Bar */}
          <div style={styles.quickChips}>
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                style={styles.chip}
                onClick={() => {
                  setFlow(null);
                  handleSend(chip);
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            style={styles.inputRow}
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              style={styles.input}
              type="text"
              placeholder={
                flow
                  ? 'Type your reply or tap an option above...'
                  : 'Ask about services, slots, booking, MediVault...'
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" style={styles.sendBtn} aria-label="Send message">
              <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        style={styles.floatingBtn}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open HomeoEase Smart Assistant"
        title="HomeoEase Smart Assistant"
      >
        {isOpen ? (
          <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>
    </>
  );
};

export default ClinicChatbot;