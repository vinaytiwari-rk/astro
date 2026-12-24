export type AndroidBackOutcome = 'handled' | 'exit';

export interface AppBackContext {
  hasOpenModal: boolean;
  hasDomDialog: boolean;
  hasHistory: boolean;
  currentView: string;
  closeTopModal: () => void;
  closeDomDialog: () => void;
  goBack: () => void;
}

export function resolveAppBackAction(ctx: AppBackContext): AndroidBackOutcome {
  if (ctx.hasOpenModal) {
    ctx.closeTopModal();
    return 'handled';
  }
  if (ctx.hasDomDialog) {
    ctx.closeDomDialog();
    return 'handled';
  }
  if (ctx.hasHistory || ctx.currentView !== 'home') {
    ctx.goBack();
    return 'handled';
  }
  return 'exit';
}

export interface ModeRouterBackContext {
  screenState: 'selector' | 'personal' | 'world' | 'vastu';
  hasDomDialog: boolean;
  closeDomDialog: () => void;
  goToSelector: () => void;
}

export function resolveModeRouterBackAction(ctx: ModeRouterBackContext): AndroidBackOutcome {
  if (ctx.hasDomDialog) {
    ctx.closeDomDialog();
    return 'handled';
  }
  if (ctx.screenState !== 'selector') {
    ctx.goToSelector();
    return 'handled';
  }
  return 'exit';
}
