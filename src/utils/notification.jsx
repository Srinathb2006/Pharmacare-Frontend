import Swal from 'sweetalert2';
import 'animate.css';
import { CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';
import ReactDOMServer from 'react-dom/server';

export const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3500,
  timerProgressBar: true,
  background: 'rgba(255,255,255,0.88)',
  customClass: {
    popup: 'premium-toast',
    title: 'premium-toast-title',
    icon: 'premium-toast-icon',
  },
  showClass: {
    popup: 'animate__animated animate__fadeInRight',
  },
  hideClass: {
    popup: 'animate__animated animate__fadeOutRight',
  },
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  },
});

const renderIcon = (Icon, color) =>
  ReactDOMServer.renderToString(
    <Icon size={18} strokeWidth={2} color={color} />
  );

export const notifySuccess = (message) => {
  Toast.fire({
    title: message,
    iconHtml: renderIcon(CheckCircle, '#059669'),
    customClass: {
      popup: 'premium-toast premium-success',
    },
  });
};

export const notifyError = (message) => {
  Toast.fire({
    title: message,
    iconHtml: renderIcon(XCircle, '#dc2626'),
    timer: 4500,
    customClass: {
      popup: 'premium-toast premium-error',
    },
  });
};

export const notifyWarning = (message) => {
  Toast.fire({
    title: message,
    iconHtml: renderIcon(AlertTriangle, '#d97706'),
    timer: 4000,
    customClass: {
      popup: 'premium-toast premium-warning',
    },
  });
};

export const notifyInfo = (message) => {
  Toast.fire({
    title: message,
    iconHtml: renderIcon(Info, '#2563eb'),
    customClass: {
      popup: 'premium-toast premium-info',
    },
  });
};

export const confirmDialog = async (config = {}) => {
  const {
    title = 'Are you sure?',
    text = 'This action cannot be undone.',
    confirmButtonText = 'Yes, proceed',
    cancelButtonText = 'Cancel',
    icon = 'warning',
    confirmButtonColor = '#059669',
    cancelButtonColor = '#9ca3af',
  } = config;

  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor,
    cancelButtonColor,
    confirmButtonText,
    cancelButtonText,
    background: 'rgba(255,255,255,0.92)',
    color: '#1f2937',
    backdrop: 'rgba(0,0,0,0.15)',
    customClass: {
      popup: 'premium-dialog',
      confirmButton: 'premium-confirm-btn',
      cancelButton: 'premium-cancel-btn',
    },
  });

  return result.isConfirmed;
};
