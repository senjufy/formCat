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
            <div class="formcat-menu">
                <button id="formcat-fill">Fill This Form</button>
                <button id="formcat-teach">Teach Me a Field</button>
            </div>
        `;

        this.bubble.querySelector('#formcat-fill').addEventListener('click', () => {
            console.log('🐱 FormCat: Fill requested');
        });

        this.bubble.querySelector('#formcat-teach').addEventListener('click', () => {
            console.log('🐱 FormCat: Teach mode requested');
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
        this.bubble.style.left = `${catRect.left + catRect.width / 2}px`;
        this.bubble.style.top = `${catRect.top - 8}px`;
    }

    appear() {
        if (this.state !== 'hidden') return;
        this.createNeko();
        this.createBubble();
        this.state = 'active';
        this.walkToFirstField();
    }

    walkToFirstField() {
        if (!this.neko) return;

        const firstField = document.querySelector('input:not([type="hidden"]), select, textarea');
        if (!firstField) return;

        const rect = firstField.getBoundingClientRect();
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

    toggleMenu() {
        if (!this.bubble) return;
        this.bubble.classList.toggle('hidden');
        this.updateBubblePosition();
    }
}

window.formCat = new FormCat();

if (window.__formCatShouldAppear) {
    window.formCat.appear();
}
