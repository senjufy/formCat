/**
 * FormCat - content/cat.js
 * Uses upstream neko.js and adds FormCat-specific menu behavior.
 */

class FormCat {
    constructor() {
        this.state = 'hidden';
        this.neko = null;
        this.bubble = null;
        this.bubbleAnimationFrame = null;
        this.context = null;
        this.speech = null;
        this.speechAnimationFrame = null;
        this.speechTimeout = null;
    }

    createNeko() {
        if (this.neko || typeof window.createNeko !== 'function') {
            return;
        }

        this.neko = window.createNeko({
            allowBehaviorChange: false
        });

        // We handle interactions ourselves, so re-enable pointer events.
        this.neko.element.style.pointerEvents = 'auto';
        this.neko.element.style.cursor = 'pointer';
        this.neko.element.style.setProperty('position', 'fixed', 'important');

        // Keep chase mode but target a fixed position near the detected form.
        this.neko.formcatTargetX = this.neko.targetX;
        this.neko.formcatTargetY = this.neko.targetY;
        this.neko.chaseMouse = function () {
            this.runTowards(this.formcatTargetX, this.formcatTargetY);
        };
        this.neko.behaviorMode = window.BehaviorMode.CHASE_MOUSE;

        this.neko.element.addEventListener('mousedown', (event) => {
            event.preventDefault();
            this.toggleMenu();
        });
    }

    createBubble() {
        if (this.bubble) return;

        this.bubble = document.createElement('div');
        this.bubble.className = 'formcat-bubble hidden';
        this.bubble.innerHTML = `
            <button type="button" class="formcat-close" aria-label="Close menu">×</button>
            <div class="formcat-menu">
                <button id="formcat-fill">Fill This Form</button>
                <button id="formcat-teach">Teach Me a Field</button>
            </div>
        `;

        this.bubble.querySelector('.formcat-close').addEventListener('click', () => {
            this.hideMenu();
        });

        this.bubble.querySelector('#formcat-fill').addEventListener('click', async () => {
            console.log('FormCat: Fill requested');
            
            // 1. Scan for fields
            const detectedFields = FormReader.scanFields();
            if (detectedFields.length === 0) {
                this.speak("No fields recognized! Try 'Teach Mode'.");
                return;
            }

            // 2. Get data from Vault
            const vault = await Vault.get('formcat_vault');
            if (!vault) {
                this.speak("Vault is empty! Fill it in the popup.");
                return;
            }

            let userData = vault.data;
            if (vault.isEncrypted) {
                const password = Vault.getSessionPassword() || prompt("Vault is locked! Enter Master Password:");
                if (!password) return;
                
                userData = VaultEncryption.decryptJSON(vault.data, password);
                if (!userData) {
                    this.speak("Wrong password! Try again.");
                    return;
                }
                Vault.setSessionPassword(password); // Store for session
            }

            if (!userData) {
                this.speak("No data found in vault.");
                return;
            }

            // 3. Fill fields
            FormFiller.fillFields(detectedFields, userData);
            this.speak(`FormCat: Purr-fect! Filled ${detectedFields.length} fields.`);
        });

        this.bubble.querySelector('#formcat-teach').addEventListener('click', () => {
            console.log('FormCat: Teach mode requested');
            this.hideMenu();
            if (window.TeachMode) {
                window.TeachMode.toggle();
            }
        });

        document.body.appendChild(this.bubble);
        this.startBubbleTracking();
    }

    startBubbleTracking() {
        if (this.bubbleAnimationFrame) return;

        const tick = () => {
            this.updateBubblePosition();
            this.bubbleAnimationFrame = window.requestAnimationFrame(tick);
        };

        this.bubbleAnimationFrame = window.requestAnimationFrame(tick);
    }

    updateBubblePosition() {
        if (!this.neko || !this.bubble || this.bubble.classList.contains('hidden')) {
            return;
        }

        const catRect = this.neko.element.getBoundingClientRect();
        const bubbleRect = this.bubble.getBoundingClientRect();
        const bubbleWidth = Math.max(1, bubbleRect.width);
        const bubbleHeight = Math.max(1, bubbleRect.height);
        const left = this.clamp(
            catRect.left + catRect.width / 2,
            bubbleWidth / 2 + 8,
            window.innerWidth - bubbleWidth / 2 - 8
        );
        const top = Math.max(bubbleHeight + 8, catRect.top - 8);

        this.bubble.style.left = `${left}px`;
        this.bubble.style.top = `${top}px`;
    }

    setContext(context) {
        this.context = context || null;
    }

    appear(context) {
        if (context) {
            this.setContext(context);
        }

        if (this.state !== 'hidden') {
            this.walkToContext();
            return;
        }
        this.createNeko();
        this.createBubble();
        this.state = 'active';
        this.walkToContext();
    }

    getContextAnchorField() {
        if (this.context && this.context.anchorField && this.context.anchorField.isConnected) {
            return this.context.anchorField;
        }
        return document.querySelector('input:not([type="hidden"]), select, textarea');
    }

    walkToContext() {
        if (!this.neko) return;

        const anchorField = this.getContextAnchorField();
        if (!anchorField) return;

        const rect = anchorField.getBoundingClientRect();
        const startY = Math.max(0, Math.min(window.innerHeight - 32, rect.top));
        const targetX = Math.max(0, rect.left - 28);
        const targetY = Math.max(0, rect.top + Math.min(rect.height, 24));

        this.neko.x = -40;
        this.neko.logicX = -40;
        this.neko.prevLogicX = -40;
        this.neko.y = startY;
        this.neko.logicY = startY;
        this.neko.prevLogicY = startY;
        this.neko.updatePosition();

        this.neko.formcatTargetX = targetX;
        this.neko.formcatTargetY = targetY;
    }

    clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    toggleMenu() {
        if (!this.bubble) return;
        this.bubble.classList.toggle('hidden');
        this.updateBubblePosition();
    }

    hideMenu() {
        if (!this.bubble) return;
        this.bubble.classList.add('hidden');
    }

    speak(text) {
        if (!this.neko) return;

        this.clearSpeech();

        this.speech = document.createElement('div');
        this.speech.className = 'formcat-speech';
        this.speech.innerText = text;
        this.speech.style.position = 'fixed';
        this.speech.style.zIndex = '1000001';

        document.body.appendChild(this.speech);

        const updatePos = () => {
            if (!this.neko || !this.speech || !this.speech.parentElement) return;
            const anchorRect = this.getSpeechAnchorRect();
            const speechRect = this.speech.getBoundingClientRect();
            const speechWidth = Math.max(1, speechRect.width);
            const speechHeight = Math.max(1, speechRect.height);
            const left = this.clamp(
                anchorRect.left + anchorRect.width / 2,
                speechWidth / 2 + 8,
                window.innerWidth - speechWidth / 2 - 8
            );
            const desiredTop = anchorRect.top - 8;
            const top = this.clamp(desiredTop, speechHeight + 8, window.innerHeight - 8);
            this.speech.style.left = `${left}px`;
            this.speech.style.top = `${top}px`;
            this.speechAnimationFrame = requestAnimationFrame(updatePos);
        };
        updatePos();

        this.speechTimeout = setTimeout(() => {
            this.clearSpeech();
        }, 3000);
    }

    getSpeechAnchorRect() {
        if (this.bubble && !this.bubble.classList.contains('hidden')) {
            return this.bubble.getBoundingClientRect();
        }
        return this.neko.element.getBoundingClientRect();
    }

    clearSpeech() {
        if (this.speechAnimationFrame) {
            cancelAnimationFrame(this.speechAnimationFrame);
            this.speechAnimationFrame = null;
        }
        if (this.speechTimeout) {
            clearTimeout(this.speechTimeout);
            this.speechTimeout = null;
        }
        if (this.speech && this.speech.parentElement) {
            this.speech.remove();
        }
        this.speech = null;
    }
}

window.formCat = new FormCat();

if (window.__formCatShouldAppear) {
    window.formCat.appear(window.__formCatContext || null);
}
