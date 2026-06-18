'use client';

import * as React from 'react';

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 3000;

type ToastVariant = 'default' | 'destructive' | 'success';

export type Toast = {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
};

type Action =
  | { type: 'ADD_TOAST'; toast: Toast }
  | { type: 'REMOVE_TOAST'; toastId: string }
  | { type: 'DISMISS_TOAST'; toastId: string };

type State = { toasts: Toast[] };

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      };
    case 'DISMISS_TOAST': {
      const { toastId } = action;
      if (!toastTimeouts.has(toastId)) {
        const timeout = setTimeout(() => {
          toastTimeouts.delete(toastId);
          dispatch({ type: 'REMOVE_TOAST', toastId });
        }, TOAST_REMOVE_DELAY);
        toastTimeouts.set(toastId, timeout);
      }
      return state;
    }
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      };
  }
}

let memoryState: State = { toasts: [] };
const listeners: Array<(state: State) => void> = [];

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((l) => l(memoryState));
}

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

type ToastInput = Omit<Toast, 'id'>;

function toast(input: ToastInput) {
  const id = genId();
  const duration = input.duration ?? 4000;

  dispatch({ type: 'ADD_TOAST', toast: { ...input, id } });

  const timeout = setTimeout(() => {
    dispatch({ type: 'DISMISS_TOAST', toastId: id });
  }, duration);
  toastTimeouts.set(id, timeout);

  return { id };
}

function useToast() {
  const [state, setState] = React.useState<State>(memoryState);

  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const idx = listeners.indexOf(setState);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  return {
    toasts: state.toasts,
    toast,
    dismiss: (toastId: string) => dispatch({ type: 'DISMISS_TOAST', toastId }),
  };
}

export { useToast, toast };
