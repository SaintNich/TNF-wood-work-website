function initializePolicyContents() {
    const navigation = document.querySelector(".policy-nav");
    const toggle = navigation?.querySelector("button[aria-controls]");
    const contents = toggle && document.getElementById(toggle.getAttribute("aria-controls"));

    if (!navigation || !toggle || !contents) {
        return;
    }

    const mobileLayout = window.matchMedia("(width < 37.5rem)");

    function setExpanded(expanded) {
        toggle.setAttribute("aria-expanded", String(expanded));
        contents.hidden = !expanded;
    }

    function updateLayout() {
        if (mobileLayout.matches) {
            // Do not leave keyboard focus inside a list that is about to be hidden.
            if (contents.contains(document.activeElement)) {
                toggle.focus({preventScroll: true});
            }
            setExpanded(false);
        } else {
            setExpanded(true);
            if (document.activeElement === toggle) {
                contents.querySelector("a")?.focus({preventScroll: true});
            }
        }
    }

    toggle.addEventListener("click", () => {
        setExpanded(toggle.getAttribute("aria-expanded") !== "true");
    });

    contents.addEventListener("click", (event) => {
        const link = event.target.closest('a[href^="#"]');

        if (!link || event.defaultPrevented || event.button !== 0 ||
            event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
            return;
        }

        const destination = document.getElementById(link.hash.slice(1));

        if (mobileLayout.matches && destination) {
            // Close before the native anchor scroll so the destination is unobscured.
            setExpanded(false);
            destination.focus({preventScroll: true});
        }
    });

    navigation.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobileLayout.matches &&
            toggle.getAttribute("aria-expanded") === "true") {
            setExpanded(false);
            toggle.focus({preventScroll: true});
            event.stopPropagation();
        }
    });

    navigation.addEventListener("focusout", (event) => {
        if (mobileLayout.matches && event.relatedTarget &&
            !navigation.contains(event.relatedTarget)) {
            setExpanded(false);
        }
    });

    window.addEventListener("hashchange", () => {
        if (mobileLayout.matches && toggle.getAttribute("aria-expanded") === "true") {
            if (contents.contains(document.activeElement)) {
                toggle.focus({preventScroll: true});
            }
            setExpanded(false);
        }
    });

    mobileLayout.addEventListener("change", updateLayout);
    navigation.classList.add("disclosure-ready");
    updateLayout();
}

initializePolicyContents();
