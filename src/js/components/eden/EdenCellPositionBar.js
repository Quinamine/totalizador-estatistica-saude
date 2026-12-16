export const EdenCellPositionBar = {
    displayElClasses: {
        base: 'eden-c-cell-position-bar__label',
        rowCategoryLabel: '--row-category',
        rowLabel: '--row',
        colLabel: '--col',
        complementaryLabel: '--complementary'
    },

    init() {
        this.cacheElements();
        this.bindEvents();
    },

    cacheElements() {
        this.container = document.querySelector('[data-js="cell-position-bar"]');
        this.contentArea = document.querySelector('[data-js="content-area"]');
    },

    bindEvents() {
        if (!this.contentArea) return;

        this.contentArea.addEventListener('focusin', (e) => {
            const isInput = e.target.closest('input:not([readonly])');
            const tableCell = e.target.closest('td');

            if (!isInput || !tableCell) return;

            this.updateTableLocator(e.target);
        });

        this.contentArea.addEventListener('focusout', () => this.clearLabels());
    },

    getCellCoordinates(field) {
        const td = field.closest('td');
        const tr = field.closest('tr');
        const table = field.closest('table');

        if (!td || !tr || !table) return { rowCategoryLabel: null, rowLabel: null, colLabel: null, complementaryLabel: null };

        const isBalanceteRequisition = table.dataset.isRequisition === 'true';

        const rowLabelColIndex = td.dataset.rowLabelColIndex ?? tr.dataset.rowLabelColIndex ?? table.dataset.rowLabelColIndex;
        let rowLabel = tr.children[rowLabelColIndex] || null;

        if (isBalanceteRequisition && rowLabel) {
            rowLabel = rowLabel.querySelector('input');
        }

        const rowCategoryId = td.dataset.rowCategoryId ?? tr.dataset.rowCategoryId;
        const rowCategoryLabel = table.querySelector(`[data-row-category-label="${rowCategoryId}"]`) ||
            document.querySelector(`[data-row-category-label="${rowCategoryId}"]`);

        const thOffset = tr.querySelectorAll('th').length;
        const tdOffset = Array.from(tr.children).filter(el =>
            el.tagName === 'TD' && 
            el.cellIndex < td.cellIndex &&
            !el.classList.contains('eden-c-table__cell--na') &&
            !el.querySelector('input')
        ).length;

        let colId = td.dataset.colLabelIndex ?? (td.cellIndex - thOffset - tdOffset) + 1;

        const isDahModule = table.closest('div.tes-dah');
        const hasTdSpacer = Array.from(tr.children).some(el => el.matches('.eden-u-cell-spacer'));
        if (isDahModule && hasTdSpacer) {
            colId = Number(colId) - 1;
        }

        let colLabel = table.querySelector(`[data-col-label~="c${colId}"]`);
        const complementaryId = colId;
        let complementaryLabel = table.querySelector(`[data-complementary-label~="c${complementaryId}"]`);

        // NUTRITION MODULE 
        const isNutritionModule = table.closest('div.tes-nutricao');
        const isFormulaInput = field.closest('div.tes-nutricao__grid-formula');
        if (isNutritionModule && isFormulaInput) {
            rowLabel = field.previousElementSibling ? field.previousElementSibling : null;

            if (tr?.dataset?.rowCategoryId === "desparasitacao") {
                complementaryLabel = tr.children[0];
            }
        }

        // ITS MODULE
        const isItsModule = table.closest('div.tes-its');
        if (isItsModule) {
            const compEls = table.querySelectorAll(`[data-complementary-label~="c${colId}"]`);
            if (compEls.length > 0) {
                const combinedText = Array.from(compEls)
                    .map(el => (el.textContent || '').replace(/\s+/g, ' ').trim())
                    .filter(Boolean)
                    .join(', ');

                complementaryLabel = { textContent: combinedText, innerText: combinedText };
            } else {
                complementaryLabel = null;
            }
        }


        // ATS MODULE
        const isAtsModule = table.closest('div.tes-ats');
        if (isAtsModule) {
            const hasRowGroup = tr.dataset.rowGroupId;
            if (hasRowGroup) {
                const id = tr.dataset.rowGroupId;
                const label = table.querySelector(`[data-row-group-label="${id}"]`);

                complementaryLabel = label;
            }

            colLabel = document.querySelector(`[data-col-label~="c${colId}"]`)

        }

        let labels = isAtsModule
            ? { rowCategoryLabel, complementaryLabel, rowLabel, colLabel }
            : { rowCategoryLabel, rowLabel, colLabel, complementaryLabel };

        return labels;
    },


    updateTableLocator(field) {
        const labels = this.getCellCoordinates(field);

        const existingLabels = Object.entries(labels).filter(([, label]) => {
            if (!label) return false;
            const text = label.value !== undefined ? label.value : label.textContent;
            return text && text.trim() !== '';
        });

        this.clearLabels();

        existingLabels.forEach(([key, label]) => {
            const span = document.createElement('span');
            const baseClass = this.displayElClasses.base;
            span.className = baseClass;

            const modifierSuffix = this.displayElClasses[key];
            if (modifierSuffix) {
                span.classList.add(`${baseClass}${modifierSuffix}`);

                const rawText = label.value !== undefined ? label.value : label.innerText;
                span.textContent = rawText
                    .replace(/\s+/g, ' ').trim()
                    .replace(/(?<=[a-zA-Zá-úÁ-Ú])-(\s*)(?=[a-zA-Zá-úÁ-Ú])/g, '')

                span.title = span.textContent;
            }

            this.container.appendChild(span);
        });
    },

    clearLabels() {
        if (this.container) {
            this.container.textContent = '';
        }
    }
};
