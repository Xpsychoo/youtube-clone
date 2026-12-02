import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { FiX } from 'react-icons/fi';

import './CommandPalette.scss';
import { SHORTCUT_GROUPS } from '../Player/KeyboardShortcuts';
import { closeOverlay } from '../../store/uiSlice';

const Keys = ({ keys }) => keys.map((key) => <kbd key={key}>{key}</kbd>);

const ShortcutsDialog = () => {
  const dispatch = useDispatch();
  const close = () => dispatch(closeOverlay());

  useEffect(() => {
    const onKeyDown = (e) => e.key === 'Escape' && dispatch(closeOverlay());
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [dispatch]);

  return (
    <div className="overlay-backdrop" onMouseDown={close}>
      <div
        className="shortcuts-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="shortcuts-dialog__head">
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          <button className="icon-btn" onClick={close} aria-label="Close" autoFocus>
            <FiX />
          </button>
        </div>
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title}>
            <h3>{group.title}</h3>
            <dl>
              {group.items.map((item) => (
                <div key={item.label} className="shortcuts-dialog__row">
                  <dt>{item.label}</dt>
                  <dd>
                    <Keys keys={item.keys} />
                    {item.alt && (
                      <>
                        <span className="shortcuts-dialog__or">/</span>
                        <Keys keys={item.alt} />
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <p className="shortcuts-dialog__note">
          Playback keys work anywhere on the page, but not while the YouTube player itself has focus. Click outside the video first.
        </p>
      </div>
    </div>
  );
};

export default ShortcutsDialog;
