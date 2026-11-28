"use client";

import { useEffect, useRef } from "react";

/**
 * Study Hub interactive lab (/exp3).
 * React is used strictly as a mounting layer; all 10 interactive widgets
 * are implemented inside `useEffect` using plain JavaScript DOM APIs.
 */
export function StudyHubClient() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // -----------------------------------------------------------------------
    // Helper: select elements exclusively by `data-*` attributes
    // -----------------------------------------------------------------------
    const byData = <T extends HTMLElement>(attr: string): T | null =>
      root.querySelector<T>(`[${attr}]`);

    // -----------------------------------------------------------------------
    // 1. Live Clock & Time-Based Greeting (setInterval + textContent)
    //    Populated only on the client to prevent SSR hydration mismatches.
    // -----------------------------------------------------------------------
    const clockEl = byData<HTMLElement>("data-clock");
    const greetingEl = byData<HTMLElement>("data-greeting");

    const updateClockAndGreeting = () => {
      const now = new Date();
      const hours = now.getHours();

      if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      }

      if (greetingEl) {
        let greeting = "Good evening, learner.";
        if (hours < 12) {
          greeting = "Good morning, learner.";
        } else if (hours < 17) {
          greeting = "Good afternoon, learner.";
        }
        greetingEl.textContent = greeting;
      }
    };

    updateClockAndGreeting();
    const clockIntervalId = window.setInterval(updateClockAndGreeting, 1000);

    // -----------------------------------------------------------------------
    // 2. Light / Dark Theme Toggle (Element.setAttribute -> CSS custom props)
    // -----------------------------------------------------------------------
    const themeToggleBtn = byData<HTMLButtonElement>("data-theme-toggle");

    const handleThemeToggle = () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);

      if (themeToggleBtn) {
        themeToggleBtn.textContent =
          next === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
        themeToggleBtn.setAttribute("aria-pressed", String(next === "dark"));
      }
    };

    themeToggleBtn?.addEventListener("click", handleThemeToggle);

    // -----------------------------------------------------------------------
    // 6. Progress Bar Animated with requestAnimationFrame
    //    Interpolates the visual bar width toward the completed-task ratio.
    // -----------------------------------------------------------------------
    const progressFill = byData<HTMLElement>("data-progress-fill");
    const progressPercentEl = byData<HTMLElement>("data-progress-percent");
    const progressCountsEl = byData<HTMLElement>("data-progress-counts");
    const todoListEl = byData<HTMLUListElement>("data-todo-list");

    let currentPercent = 0;
    let targetPercent = 0;
    let rafId: number | null = null;

    const animateProgress = () => {
      const diff = targetPercent - currentPercent;
      if (Math.abs(diff) < 0.25) {
        currentPercent = targetPercent;
        if (progressFill) {
          progressFill.style.width = `${currentPercent.toFixed(1)}%`;
        }
        if (progressPercentEl) {
          progressPercentEl.textContent = `${Math.round(currentPercent)}%`;
        }
        rafId = null;
        return;
      }

      currentPercent += diff * 0.14;
      if (progressFill) {
        progressFill.style.width = `${currentPercent.toFixed(1)}%`;
      }
      if (progressPercentEl) {
        progressPercentEl.textContent = `${Math.round(currentPercent)}%`;
      }
      rafId = window.requestAnimationFrame(animateProgress);
    };

    const syncProgressFromTodos = () => {
      if (!todoListEl) return;
      const items = todoListEl.querySelectorAll<HTMLLIElement>("[data-todo-item]");
      const total = items.length;
      let doneCount = 0;

      items.forEach((item) => {
        if (item.classList.contains("is-done")) {
          doneCount += 1;
        }
      });

      targetPercent = total === 0 ? 0 : (doneCount / total) * 100;

      if (progressCountsEl) {
        progressCountsEl.textContent = `${doneCount} / ${total} completed`;
      }

      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      rafId = window.requestAnimationFrame(animateProgress);
    };

    // -----------------------------------------------------------------------
    // 3 & 4. To-Do List (createElement/appendChild, classList, Event Delegation)
    //        + Live Search Filter (input event + hidden attribute)
    // -----------------------------------------------------------------------
    const todoForm = byData<HTMLFormElement>("data-todo-form");
    const todoInput = byData<HTMLInputElement>("data-todo-input");
    const todoSearchInput = byData<HTMLInputElement>("data-todo-search");
    const todoEmptyEl = byData<HTMLElement>("data-todo-empty");

    const applyTodoFilter = () => {
      if (!todoListEl) return;
      const query = (todoSearchInput?.value ?? "").trim().toLowerCase();
      const items = todoListEl.querySelectorAll<HTMLLIElement>("[data-todo-item]");
      let visibleCount = 0;

      items.forEach((item) => {
        const label =
          item.querySelector<HTMLElement>("[data-todo-text]")?.textContent ?? "";
        const matches = label.toLowerCase().includes(query);
        item.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      if (todoEmptyEl) {
        todoEmptyEl.hidden = visibleCount > 0;
      }
    };

    const createTodoElement = (taskText: string): HTMLLIElement => {
      // Document.createElement + appendChild
      const li = document.createElement("li");
      li.className = "exp3-todo-item";
      li.setAttribute("data-todo-item", "");

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "exp3-todo-toggle";
      toggleBtn.setAttribute("data-todo-toggle", "");
      toggleBtn.setAttribute("aria-pressed", "false");

      const checkSpan = document.createElement("span");
      checkSpan.className = "exp3-todo-check";
      checkSpan.setAttribute("data-todo-check", "");
      checkSpan.setAttribute("aria-hidden", "true");

      const textSpan = document.createElement("span");
      textSpan.className = "exp3-todo-text";
      textSpan.setAttribute("data-todo-text", "");
      textSpan.textContent = taskText;

      toggleBtn.appendChild(checkSpan);
      toggleBtn.appendChild(textSpan);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "exp3-btn exp3-btn-danger";
      deleteBtn.setAttribute("data-todo-delete", "");
      deleteBtn.setAttribute("aria-label", `Delete task: ${taskText}`);
      deleteBtn.textContent = "Delete";

      li.appendChild(toggleBtn);
      li.appendChild(deleteBtn);
      return li;
    };

    const handleTodoSubmit = (event: SubmitEvent) => {
      event.preventDefault();
      if (!todoInput || !todoListEl) return;

      const value = todoInput.value.trim();
      if (!value) {
        todoInput.focus();
        return;
      }

      const newItem = createTodoElement(value);
      todoListEl.appendChild(newItem);
      todoInput.value = "";
      todoInput.focus();

      applyTodoFilter();
      syncProgressFromTodos();
    };

    // Event delegation on the <ul> for toggling done & deleting tasks
    const handleTodoListClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const deleteBtn = target.closest<HTMLButtonElement>("[data-todo-delete]");
      if (deleteBtn) {
        const item = deleteBtn.closest<HTMLLIElement>("[data-todo-item]");
        item?.remove();
        applyTodoFilter();
        syncProgressFromTodos();
        return;
      }

      const toggleBtn = target.closest<HTMLButtonElement>("[data-todo-toggle]");
      if (toggleBtn) {
        const item = toggleBtn.closest<HTMLLIElement>("[data-todo-item]");
        if (!item) return;

        // Element.classList.toggle
        const isDone = item.classList.toggle("is-done");
        toggleBtn.setAttribute("aria-pressed", String(isDone));

        const checkSpan = toggleBtn.querySelector<HTMLElement>("[data-todo-check]");
        if (checkSpan) {
          checkSpan.textContent = isDone ? "✓" : "";
        }

        syncProgressFromTodos();
      }
    };

    todoForm?.addEventListener("submit", handleTodoSubmit);
    todoListEl?.addEventListener("click", handleTodoListClick);
    todoSearchInput?.addEventListener("input", applyTodoFilter);

    // Initialize progress bar for seeded tasks
    syncProgressFromTodos();

    // -----------------------------------------------------------------------
    // 5. Click Counter with Reset Button (addEventListener + textContent)
    // -----------------------------------------------------------------------
    const counterValueEl = byData<HTMLElement>("data-counter-value");
    const counterIncBtn = byData<HTMLButtonElement>("data-counter-inc");
    const counterResetBtn = byData<HTMLButtonElement>("data-counter-reset");
    let count = 0;

    const handleCounterInc = () => {
      count += 1;
      if (counterValueEl) {
        counterValueEl.textContent = String(count);
      }
    };

    const handleCounterReset = () => {
      count = 0;
      if (counterValueEl) {
        counterValueEl.textContent = "0";
      }
    };

    counterIncBtn?.addEventListener("click", handleCounterInc);
    counterResetBtn?.addEventListener("click", handleCounterReset);

    // -----------------------------------------------------------------------
    // 7. Accessible Modal (open/close, Escape key, backdrop click, restore focus)
    // -----------------------------------------------------------------------
    const modalOpenBtn = byData<HTMLButtonElement>("data-modal-open");
    const modalBackdrop = byData<HTMLElement>("data-modal-backdrop");
    const modalCloseBtn = byData<HTMLButtonElement>("data-modal-close");
    const modalDoneBtn = byData<HTMLButtonElement>("data-modal-done");
    let lastFocusedBeforeModal: HTMLElement | null = null;

    const openModal = () => {
      if (!modalBackdrop) return;
      lastFocusedBeforeModal = document.activeElement as HTMLElement | null;
      modalBackdrop.hidden = false;
      modalCloseBtn?.focus();
    };

    const closeModal = () => {
      if (!modalBackdrop || modalBackdrop.hidden) return;
      modalBackdrop.hidden = true;
      (lastFocusedBeforeModal ?? modalOpenBtn)?.focus();
    };

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && modalBackdrop && !modalBackdrop.hidden) {
        closeModal();
      }
    };

    modalOpenBtn?.addEventListener("click", openModal);
    modalCloseBtn?.addEventListener("click", closeModal);
    modalDoneBtn?.addEventListener("click", closeModal);
    modalBackdrop?.addEventListener("click", handleBackdropClick);
    window.addEventListener("keydown", handleGlobalKeyDown);

    // -----------------------------------------------------------------------
    // 8. FAQ Accordion (Event delegation + aria-expanded)
    // -----------------------------------------------------------------------
    const faqListEl = byData<HTMLElement>("data-faq-list");

    const handleFaqClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const trigger = target?.closest<HTMLButtonElement>("[data-faq-trigger]");
      if (!trigger) return;

      const item = trigger.closest<HTMLElement>("[data-faq-item]");
      const panel = item?.querySelector<HTMLElement>("[data-faq-panel]");
      if (!panel) return;

      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const nextExpanded = !expanded;
      trigger.setAttribute("aria-expanded", String(nextExpanded));
      panel.hidden = !nextExpanded;
    };

    faqListEl?.addEventListener("click", handleFaqClick);

    // -----------------------------------------------------------------------
    // 9. Feedback Form with Inline Validation (submit + textContent errors)
    // -----------------------------------------------------------------------
    const feedbackForm = byData<HTMLFormElement>("data-feedback-form");
    const fbNameInput = byData<HTMLInputElement>("data-fb-name");
    const fbEmailInput = byData<HTMLInputElement>("data-fb-email");
    const fbMessageInput = byData<HTMLTextAreaElement>("data-fb-message");
    const fbNameError = byData<HTMLElement>("data-fb-name-error");
    const fbEmailError = byData<HTMLElement>("data-fb-email-error");
    const fbMessageError = byData<HTMLElement>("data-fb-message-error");
    const fbStatus = byData<HTMLElement>("data-fb-status");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const handleFeedbackSubmit = (event: SubmitEvent) => {
      event.preventDefault();
      let isValid = true;

      const nameVal = (fbNameInput?.value ?? "").trim();
      const emailVal = (fbEmailInput?.value ?? "").trim();
      const msgVal = (fbMessageInput?.value ?? "").trim();

      if (!nameVal) {
        if (fbNameError) fbNameError.textContent = "Name is required.";
        fbNameInput?.setAttribute("aria-invalid", "true");
        isValid = false;
      } else {
        if (fbNameError) fbNameError.textContent = "";
        fbNameInput?.removeAttribute("aria-invalid");
      }

      if (!emailVal) {
        if (fbEmailError) fbEmailError.textContent = "Email is required.";
        fbEmailInput?.setAttribute("aria-invalid", "true");
        isValid = false;
      } else if (!emailPattern.test(emailVal)) {
        if (fbEmailError) fbEmailError.textContent = "Enter a valid email address.";
        fbEmailInput?.setAttribute("aria-invalid", "true");
        isValid = false;
      } else {
        if (fbEmailError) fbEmailError.textContent = "";
        fbEmailInput?.removeAttribute("aria-invalid");
      }

      if (!msgVal) {
        if (fbMessageError) fbMessageError.textContent = "Message is required.";
        fbMessageInput?.setAttribute("aria-invalid", "true");
        isValid = false;
      } else {
        if (fbMessageError) fbMessageError.textContent = "";
        fbMessageInput?.removeAttribute("aria-invalid");
      }

      if (fbStatus) {
        if (isValid) {
          fbStatus.hidden = false;
          fbStatus.textContent = `Thanks, ${nameVal}! Your feedback was validated in the DOM.`;
          feedbackForm?.reset();
        } else {
          fbStatus.hidden = true;
          fbStatus.textContent = "";
        }
      }
    };

    feedbackForm?.addEventListener("submit", handleFeedbackSubmit);

    // -----------------------------------------------------------------------
    // 10. Scroll-Reveal via IntersectionObserver
    // -----------------------------------------------------------------------
    const revealEls = root.querySelectorAll<HTMLElement>("[data-reveal]");
    let observer: IntersectionObserver | null = null;

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );

      revealEls.forEach((el) => observer?.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    // -----------------------------------------------------------------------
    // Cleanup: clear interval, animation frame, observer, and all listeners
    // -----------------------------------------------------------------------
    return () => {
      window.clearInterval(clockIntervalId);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      observer?.disconnect();

      themeToggleBtn?.removeEventListener("click", handleThemeToggle);
      todoForm?.removeEventListener("submit", handleTodoSubmit);
      todoListEl?.removeEventListener("click", handleTodoListClick);
      todoSearchInput?.removeEventListener("input", applyTodoFilter);
      counterIncBtn?.removeEventListener("click", handleCounterInc);
      counterResetBtn?.removeEventListener("click", handleCounterReset);
      modalOpenBtn?.removeEventListener("click", openModal);
      modalCloseBtn?.removeEventListener("click", closeModal);
      modalDoneBtn?.removeEventListener("click", closeModal);
      modalBackdrop?.removeEventListener("click", handleBackdropClick);
      window.removeEventListener("keydown", handleGlobalKeyDown);
      faqListEl?.removeEventListener("click", handleFaqClick);
      feedbackForm?.removeEventListener("submit", handleFeedbackSubmit);
    };
  }, []);

  return (
    <div ref={rootRef} className="exp3" data-exp3-root="" data-theme="light">
      <div className="exp3-container">
        {/* Header: Live Clock, Greeting & Theme Toggle */}
        <header className="exp3-header">
          <div className="exp3-brand">
            <h1 className="exp3-title">Study Hub</h1>
            <p className="exp3-greeting" data-greeting="">
              Loading greeting...
            </p>
          </div>

          <div className="exp3-header-actions">
            <div className="exp3-clock" data-clock="" aria-live="off">
              --:--:--
            </div>
            <button
              type="button"
              className="exp3-btn"
              data-theme-toggle=""
              aria-pressed="false"
            >
              Switch to Dark Mode
            </button>
            <button
              type="button"
              className="exp3-btn exp3-btn-primary"
              data-modal-open=""
            >
              Study Tips Modal
            </button>
          </div>
        </header>

        <main className="exp3-grid">
          {/* Progress Bar Card */}
          <section className="exp3-card exp3-span-full" data-reveal="">
            <h2 className="exp3-card-title">Session Progress</h2>
            <p className="exp3-card-subtitle">
              Animated with <code>requestAnimationFrame</code> based on completed
              tasks below.
            </p>
            <div className="exp3-progress-track" aria-hidden="true">
              <div className="exp3-progress-fill" data-progress-fill="" />
            </div>
            <div className="exp3-progress-meta">
              <span data-progress-counts="">0 / 3 completed</span>
              <span data-progress-percent="">0%</span>
            </div>
          </section>

          {/* To-Do List + Live Search Card */}
          <section className="exp3-card" data-reveal="">
            <h2 className="exp3-card-title">Study Tasks</h2>
            <p className="exp3-card-subtitle">
              Add via <code>createElement</code>, toggle with{" "}
              <code>classList</code>, delete via event delegation.
            </p>

            <form className="exp3-row" data-todo-form="">
              <input
                type="text"
                className="exp3-input exp3-row-grow"
                placeholder="Add a study task..."
                aria-label="New study task"
                data-todo-input=""
              />
              <button type="submit" className="exp3-btn exp3-btn-primary">
                Add Task
              </button>
            </form>

            <div style={{ marginTop: "0.75rem" }}>
              <input
                type="search"
                className="exp3-input"
                placeholder="Filter tasks as you type..."
                aria-label="Filter study tasks"
                data-todo-search=""
              />
            </div>

            <ul className="exp3-todo-list" data-todo-list="">
              <li className="exp3-todo-item" data-todo-item="">
                <button
                  type="button"
                  className="exp3-todo-toggle"
                  data-todo-toggle=""
                  aria-pressed="false"
                >
                  <span
                    className="exp3-todo-check"
                    data-todo-check=""
                    aria-hidden="true"
                  />
                  <span className="exp3-todo-text" data-todo-text="">
                    Review DOM Event Delegation notes
                  </span>
                </button>
                <button
                  type="button"
                  className="exp3-btn exp3-btn-danger"
                  data-todo-delete=""
                  aria-label="Delete task: Review DOM Event Delegation notes"
                >
                  Delete
                </button>
              </li>

              <li className="exp3-todo-item is-done" data-todo-item="">
                <button
                  type="button"
                  className="exp3-todo-toggle"
                  data-todo-toggle=""
                  aria-pressed="true"
                >
                  <span
                    className="exp3-todo-check"
                    data-todo-check=""
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span className="exp3-todo-text" data-todo-text="">
                    Practice IntersectionObserver thresholds
                  </span>
                </button>
                <button
                  type="button"
                  className="exp3-btn exp3-btn-danger"
                  data-todo-delete=""
                  aria-label="Delete task: Practice IntersectionObserver thresholds"
                >
                  Delete
                </button>
              </li>

              <li className="exp3-todo-item" data-todo-item="">
                <button
                  type="button"
                  className="exp3-todo-toggle"
                  data-todo-toggle=""
                  aria-pressed="false"
                >
                  <span
                    className="exp3-todo-check"
                    data-todo-check=""
                    aria-hidden="true"
                  />
                  <span className="exp3-todo-text" data-todo-text="">
                    Build accessible modal focus restoration
                  </span>
                </button>
                <button
                  type="button"
                  className="exp3-btn exp3-btn-danger"
                  data-todo-delete=""
                  aria-label="Delete task: Build accessible modal focus restoration"
                >
                  Delete
                </button>
              </li>
            </ul>

            <p className="exp3-empty" data-todo-empty="" hidden>
              No matching tasks found.
            </p>
          </section>

          {/* Click Counter Card */}
          <section className="exp3-card" data-reveal="">
            <h2 className="exp3-card-title">Focus Streak Counter</h2>
            <p className="exp3-card-subtitle">
              Tracks completed Pomodoro intervals using{" "}
              <code>addEventListener</code> and <code>textContent</code>.
            </p>

            <div className="exp3-counter-value" data-counter-value="">
              0
            </div>

            <div className="exp3-row">
              <button
                type="button"
                className="exp3-btn exp3-btn-primary"
                data-counter-inc=""
              >
                +1 Session
              </button>
              <button type="button" className="exp3-btn" data-counter-reset="">
                Reset
              </button>
            </div>
          </section>

          {/* FAQ Accordion Card */}
          <section className="exp3-card" data-reveal="">
            <h2 className="exp3-card-title">DOM Lab FAQ</h2>
            <p className="exp3-card-subtitle">
              Accordion powered by event delegation and{" "}
              <code>aria-expanded</code>.
            </p>

            <div className="exp3-faq-list" data-faq-list="">
              <div className="exp3-faq-item" data-faq-item="">
                <button
                  type="button"
                  className="exp3-faq-trigger"
                  data-faq-trigger=""
                  aria-expanded="false"
                >
                  <span>Why select elements with data-* attributes?</span>
                  <span aria-hidden="true">+</span>
                </button>
                <div className="exp3-faq-panel" data-faq-panel="" hidden>
                  Decoupling behaviour hooks from CSS classes lets you refactor
                  styling without breaking JavaScript selectors.
                </div>
              </div>

              <div className="exp3-faq-item" data-faq-item="">
                <button
                  type="button"
                  className="exp3-faq-trigger"
                  data-faq-trigger=""
                  aria-expanded="false"
                >
                  <span>Why use event delegation on lists?</span>
                  <span aria-hidden="true">+</span>
                </button>
                <div className="exp3-faq-panel" data-faq-panel="" hidden>
                  A single listener on the parent container automatically handles
                  newly appended items and avoids per-item listener leaks.
                </div>
              </div>

              <div className="exp3-faq-item" data-faq-item="">
                <button
                  type="button"
                  className="exp3-faq-trigger"
                  data-faq-trigger=""
                  aria-expanded="false"
                >
                  <span>Why render the clock inside useEffect?</span>
                  <span aria-hidden="true">+</span>
                </button>
                <div className="exp3-faq-panel" data-faq-panel="" hidden>
                  Server-side rendering and client hydration happen at slightly
                  different times; updating the clock only on the client avoids
                  hydration mismatches.
                </div>
              </div>
            </div>
          </section>

          {/* Feedback Form Card */}
          <section className="exp3-card" data-reveal="">
            <h2 className="exp3-card-title">Study Notes Feedback</h2>
            <p className="exp3-card-subtitle">
              Inline validation using plain DOM <code>submit</code> handling.
            </p>

            <form noValidate data-feedback-form="">
              <div className="exp3-field">
                <label className="exp3-label" htmlFor="exp3-fb-name">
                  Name
                </label>
                <input
                  id="exp3-fb-name"
                  type="text"
                  className="exp3-input"
                  placeholder="Your name"
                  data-fb-name=""
                />
                <p className="exp3-error" role="alert" data-fb-name-error="" />
              </div>

              <div className="exp3-field">
                <label className="exp3-label" htmlFor="exp3-fb-email">
                  Email
                </label>
                <input
                  id="exp3-fb-email"
                  type="email"
                  className="exp3-input"
                  placeholder="you@example.com"
                  data-fb-email=""
                />
                <p className="exp3-error" role="alert" data-fb-email-error="" />
              </div>

              <div className="exp3-field">
                <label className="exp3-label" htmlFor="exp3-fb-message">
                  Message
                </label>
                <textarea
                  id="exp3-fb-message"
                  rows={3}
                  className="exp3-textarea"
                  placeholder="Share a quick study tip or question..."
                  data-fb-message=""
                />
                <p className="exp3-error" role="alert" data-fb-message-error="" />
              </div>

              <button type="submit" className="exp3-btn exp3-btn-primary">
                Submit Feedback
              </button>

              <p
                className="exp3-status"
                role="status"
                aria-live="polite"
                data-fb-status=""
                hidden
              />
            </form>
          </section>
        </main>
      </div>

      {/* Accessible Modal */}
      <div
        className="exp3-modal-backdrop"
        data-modal-backdrop=""
        role="dialog"
        aria-modal="true"
        aria-labelledby="exp3-modal-title"
        hidden
      >
        <div className="exp3-modal-dialog">
          <div className="exp3-modal-header">
            <h2 id="exp3-modal-title" className="exp3-card-title" style={{ margin: 0 }}>
              Active Recall Checklist
            </h2>
            <button
              type="button"
              className="exp3-btn"
              data-modal-close=""
              aria-label="Close modal"
            >
              Close
            </button>
          </div>
          <p className="exp3-card-subtitle">
            Close this dialog with the Close button, clicking the backdrop, or
            pressing Escape—focus returns to the button that opened it.
          </p>
          <button
            type="button"
            className="exp3-btn exp3-btn-primary"
            data-modal-done=""
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
