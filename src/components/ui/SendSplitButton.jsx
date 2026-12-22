import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  INVITE_ADDRESS,
  inviteMailto,
  inviteGmailUrl,
  inviteOutlookUrl,
  inviteCopyText,
} from "../../utils/inviteMailto";
import copyText from "../../utils/copyText";

// "Send in Gmail" plus an arrow that opens a menu of the other ways to send the
// ready-made invite email. Follows the WAI-ARIA menu button pattern.
export default function SendSplitButton() {
  const { t } = useTranslation("inviteSection");
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState("down");
  const [status, setStatus] = useState("");
  const wrapperRef = useRef(null);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const focusOnOpen = useRef("first");
  const statusTimer = useRef();
  const menuId = useId();
  const toggleId = useId();

  useEffect(() => () => clearTimeout(statusTimer.current), []);

  const items = () => Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') ?? []);

  const openMenu = (focus = "first") => {
    focusOnOpen.current = focus;
    setOpen(true);
  };

  const closeMenu = ({ returnFocus = true } = {}) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  };

  // Once open: choose a side that fits, keep the menu on screen, focus an item.
  useLayoutEffect(() => {
    if (!open || !menuRef.current || !wrapperRef.current) return;
    const menuHeight = menuRef.current.offsetHeight;
    if (menuHeight > 0) {
      const GAP = 6; // matches the CSS offset from the button
      const MARGIN = 8;
      const button = wrapperRef.current.getBoundingClientRect();
      // The invite card clips overflow, so its bottom edge is a limit too.
      const card = wrapperRef.current.closest("section")?.getBoundingClientRect();
      const navbar = document.querySelector(".navbar")?.getBoundingClientRect().bottom ?? 0;
      const bottomLimit = Math.min(window.innerHeight, card ? card.bottom : Infinity);
      const fitsBelow = bottomLimit - button.bottom >= menuHeight + GAP + MARGIN;
      setPlacement(fitsBelow ? "down" : "up");
      // Scroll just enough to keep the whole menu between the navbar and the screen bottom.
      const top = fitsBelow ? button.bottom + GAP : button.top - GAP - menuHeight;
      if (top < navbar + MARGIN) {
        window.scrollBy(0, top - navbar - MARGIN);
      } else if (top + menuHeight > window.innerHeight - MARGIN) {
        window.scrollBy(0, top + menuHeight - window.innerHeight + MARGIN);
      }
    }
    const list = items();
    (focusOnOpen.current === "last" ? list[list.length - 1] : list[0])?.focus();
  }, [open]);

  // Close on a click or tap anywhere outside.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onToggleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    }
    // Enter and Space reach onClick as a native button press.
  };

  const onMenuKeyDown = (event) => {
    const list = items();
    const index = list.indexOf(document.activeElement);
    const focusAt = (i) => list[(i + list.length) % list.length]?.focus();
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusAt(index + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusAt(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusAt(0);
        break;
      case "End":
        event.preventDefault();
        focusAt(list.length - 1);
        break;
      case "Escape":
        event.preventDefault();
        closeMenu();
        break;
      case "Tab":
        closeMenu({ returnFocus: false });
        break;
      case " ":
        // Links only activate on Enter natively; make Space work for every item.
        if (document.activeElement?.tagName === "A") {
          event.preventDefault();
          document.activeElement.click();
        }
        break;
      default:
    }
  };

  const copy = (text, successKey) => async () => {
    closeMenu();
    const ok = await copyText(text);
    clearTimeout(statusTimer.current);
    setStatus(t(ok ? successKey : "actions.copyFailed"));
    statusTimer.current = setTimeout(() => setStatus(""), 4000);
  };

  const newTab = (
    <>
      {" "}
      <span className="visually-hidden">{t("actions.newTab")}</span>
    </>
  );

  return (
    <div className="send-split">
      <div className="send-split-group" ref={wrapperRef}>
        <a className="send-split-main" href={inviteGmailUrl} target="_blank" rel="noopener noreferrer">
          {t("actions.gmail")}
          {newTab}
        </a>
        <button
          type="button"
          ref={toggleRef}
          id={toggleId}
          className="send-split-toggle"
          aria-label={t("actions.more")}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => (open ? closeMenu() : openMenu("first"))}
          onKeyDown={onToggleKeyDown}
        >
          <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-labelledby={toggleId}
          className={`send-split-menu send-split-menu--${placement}`}
          hidden={!open}
          onKeyDown={onMenuKeyDown}
        >
          <a role="menuitem" tabIndex={-1} href={inviteOutlookUrl} target="_blank" rel="noopener noreferrer" onClick={() => closeMenu()}>
            {t("actions.outlook")}
            {newTab}
          </a>
          <a role="menuitem" tabIndex={-1} href={inviteMailto} onClick={() => closeMenu()}>
            {t("actions.app")}
          </a>
          <button role="menuitem" tabIndex={-1} type="button" onClick={copy(inviteCopyText, "actions.copied")}>
            {t("actions.copy")}
          </button>
          <button role="menuitem" tabIndex={-1} type="button" onClick={copy(INVITE_ADDRESS, "actions.addressCopied")}>
            {t("actions.copyAddress")}
          </button>
        </div>
      </div>
      <p className="invite-copy-status" role="status" aria-live="polite">{status}</p>
    </div>
  );
}
