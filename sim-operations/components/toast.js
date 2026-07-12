class ToastNotificationManager {
  constructor() {
    this.container = null;
    this.createContainer();
  }

  createContainer() {
    this.container = document.createElement('div');
    this.container.id = 'toast-container';
    this.container.className = 'fixed bottom-5 right-5 flex flex-col gap-2.5 z-[9999] pointer-events-none max-w-sm w-full px-4 sm:px-0';
    document.body.appendChild(this.container);
  }

  show(message, type = 'info', duration = 4000) {
    if (!this.container) this.createContainer();

    const toast = document.createElement('div');
    toast.className = 'toast-animate-in flex items-start gap-3 p-3.5 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl shadow-2xl pointer-events-auto transition-all duration-300 transform hover:scale-[1.01]';
    
    // Type configuration
    let icon = 'info';
    let iconColorClass = 'text-indigo-400';
    let borderColorClass = 'border-l-4 border-l-indigo-500';
    
    switch (type) {
      case 'success':
        icon = 'check-circle';
        iconColorClass = 'text-emerald-400';
        borderColorClass = 'border-l-4 border-l-emerald-500';
        break;
      case 'error':
        icon = 'x-circle';
        iconColorClass = 'text-rose-400';
        borderColorClass = 'border-l-4 border-l-rose-500';
        break;
      case 'warning':
        icon = 'alert-triangle';
        iconColorClass = 'text-amber-400';
        borderColorClass = 'border-l-4 border-l-amber-500';
        break;
      case 'info':
        icon = 'info';
        iconColorClass = 'text-sky-400';
        borderColorClass = 'border-l-4 border-l-sky-500';
        break;
    }

    toast.classList.add(...borderColorClass.split(' '));

    toast.innerHTML = `
      <div class="flex-shrink-0 mt-0.5">
        <i data-lucide="${icon}" class="w-4.5 h-4.5 ${iconColorClass}"></i>
      </div>
      <div class="flex-grow min-w-0">
        <p class="text-xs font-semibold text-slate-100 leading-normal">${message}</p>
      </div>
      <button class="flex-shrink-0 text-slate-500 hover:text-slate-300 p-0.5 rounded transition-colors">
        <i data-lucide="x" class="w-3.5 h-3.5"></i>
      </button>
    `;

    this.container.appendChild(toast);

    if (window.lucide) {
      window.lucide.createIcons({
        attrs: {
          class: 'lucide-icon'
        },
        node: toast
      });
    }

    // Dismiss trigger
    const closeBtn = toast.querySelector('button');
    const dismiss = () => {
      toast.classList.add('opacity-0', 'translate-x-10');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    };

    closeBtn.addEventListener('click', dismiss);
    const timeoutId = setTimeout(dismiss, duration);
  }
}

export const toast = new ToastNotificationManager();
export default toast;
