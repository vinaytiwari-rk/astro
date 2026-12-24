import { describe, expect, it, vi } from 'vitest';
import { resolveAppBackAction, resolveModeRouterBackAction } from '../../utils/androidBackHandler';

describe('Android Hardware Back-Button & Navigation Readiness', () => {
  it('App back handler: dismisses modals and DOM dialogs before popping navigation history', () => {
    const closeTopModal = vi.fn();
    const closeDomDialog = vi.fn();
    const goBack = vi.fn();

    expect(
      resolveAppBackAction({
        hasOpenModal: true,
        hasDomDialog: true,
        hasHistory: true,
        currentView: 'vedic-horoscope',
        closeTopModal,
        closeDomDialog,
        goBack,
      })
    ).toBe('handled');
    expect(closeTopModal).toHaveBeenCalledTimes(1);
    expect(closeDomDialog).not.toHaveBeenCalled();
    expect(goBack).not.toHaveBeenCalled();

    expect(
      resolveAppBackAction({
        hasOpenModal: false,
        hasDomDialog: true,
        hasHistory: true,
        currentView: 'vedic-horoscope',
        closeTopModal,
        closeDomDialog,
        goBack,
      })
    ).toBe('handled');
    expect(closeDomDialog).toHaveBeenCalledTimes(1);
    expect(goBack).not.toHaveBeenCalled();
  });

  it('App back handler: navigates backward when history exists and exits at root home', () => {
    const closeTopModal = vi.fn();
    const closeDomDialog = vi.fn();
    const goBack = vi.fn();

    expect(
      resolveAppBackAction({
        hasOpenModal: false,
        hasDomDialog: false,
        hasHistory: true,
        currentView: 'vedic-horoscope',
        closeTopModal,
        closeDomDialog,
        goBack,
      })
    ).toBe('handled');
    expect(goBack).toHaveBeenCalledTimes(1);

    expect(
      resolveAppBackAction({
        hasOpenModal: false,
        hasDomDialog: false,
        hasHistory: false,
        currentView: 'home',
        closeTopModal,
        closeDomDialog,
        goBack,
      })
    ).toBe('exit');
  });

  it('ModeRouter back handler: closes dialog first, steps back from standalone world/vastu, exits at selector', () => {
    const closeDomDialog = vi.fn();
    const goToSelector = vi.fn();

    expect(
      resolveModeRouterBackAction({
        screenState: 'vastu',
        hasDomDialog: true,
        closeDomDialog,
        goToSelector,
      })
    ).toBe('handled');
    expect(closeDomDialog).toHaveBeenCalledTimes(1);
    expect(goToSelector).not.toHaveBeenCalled();

    expect(
      resolveModeRouterBackAction({
        screenState: 'world',
        hasDomDialog: false,
        closeDomDialog,
        goToSelector,
      })
    ).toBe('handled');
    expect(goToSelector).toHaveBeenCalledTimes(1);

    expect(
      resolveModeRouterBackAction({
        screenState: 'selector',
        hasDomDialog: false,
        closeDomDialog,
        goToSelector,
      })
    ).toBe('exit');
  });
});
