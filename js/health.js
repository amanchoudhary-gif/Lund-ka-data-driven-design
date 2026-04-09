/* ══════════════════════════════════════════
   HEALTH.JS — Non-linear health timeline
   Time stages: Hours → Days/Weeks → Months → Years → Lifetime
   Proportional widths, no equal spacing
══════════════════════════════════════════ */

(function() {

  const STAGES = [
    {
      id:       'hours',
      period:   'Within hours',
      title:    'Immediate',
      class:    'stage--hours',
      symptoms: [
        'Eye irritation & watering',
        'Sneezing, runny nose',
        'Scratchy throat',
        'Mild breathlessness',
      ],
      accent: '#c8b090',
    },
    {
      id:       'days',
      period:   'Days – Weeks',
      title:    'Repeated Response',
      class:    'stage--days',
      symptoms: [
        'Persistent cough',
        'Reduced lung capacity',
        'Recurrent sinusitis',
        'Asthma flare-ups',
        'Inflammation begins',
      ],
      accent: '#d4a060',
    },
    {
      id:       'months',
      period:   'Months',
      title:    'Onset Disease',
      class:    'stage--months',
      symptoms: [
        'COPD onset',
        'Pneumonia risk',
        'Cardiovascular disease',
        'Irregular heartbeat',
        'Bronchial scarring',
      ],
      accent: '#c87840',
    },
    {
      id:       'years',
      period:   'Years',
      title:    'Chronic Disease',
      class:    'stage--years',
      symptoms: [
        'Interstitial lung damage',
        'Lung tumour formation',
        'Systemic inflammation',
        'Severe COPD',
        'Heart wall thickening',
      ],
      accent: '#b85830',
    },
    {
      id:       'lifetime',
      period:   'Lifetime',
      title:    'Terminal & Fatal',
      class:    'stage--lifetime',
      symptoms: [
        'Lung cancer',
        'Neurological damage',
        'Heart failure',
        'Premature death',
        "Alzheimer's risk elevated",
        'Total respiratory failure',
      ],
      accent: '#9a3820',
    },
  ];

  function buildTimeline() {
    const container = document.getElementById('health-timeline');
    if (!container) return;

    container.innerHTML = '';

    // ── Stages row ──
    const stagesRow = document.createElement('div');
    stagesRow.className = 'timeline-stages';

    STAGES.forEach((stage, i) => {
      const el = document.createElement('div');
      el.className = `timeline-stage ${stage.class}`;
      el.id = `stage-${stage.id}`;
      el.style.setProperty('--accent', stage.accent);

      const indicator = document.createElement('div');
      indicator.className = 'stage-indicator';
      indicator.style.background = stage.accent;
      el.appendChild(indicator);

      const period = document.createElement('p');
      period.className = 'stage-period';
      period.textContent = stage.period;
      el.appendChild(period);

      const title = document.createElement('h4');
      title.className = 'stage-title';
      title.textContent = stage.title;
      el.appendChild(title);

      const ul = document.createElement('ul');
      ul.className = 'stage-symptoms';
      stage.symptoms.forEach(s => {
        const li = document.createElement('li');
        li.textContent = s;
        ul.appendChild(li);
      });
      el.appendChild(ul);

      // Hover to activate
      el.addEventListener('mouseenter', () => {
        document.querySelectorAll('.timeline-stage').forEach(s => s.classList.remove('active'));
        el.classList.add('active');
      });

      stagesRow.appendChild(el);
    });

    container.appendChild(stagesRow);

    // ── Axis bar ──
    const axisWrap = document.createElement('div');
    axisWrap.className = 'timeline-axis';

    const progress = document.createElement('div');
    progress.className = 'timeline-progress';
    progress.id = 'timeline-progress';
    axisWrap.appendChild(progress);

    // Time labels on axis
    const LABELS = ['Hours', 'Days–Weeks', 'Months', 'Years', 'Lifetime'];
    const POSITIONS = [0, 8, 27, 58, 88]; // % positions (non-linear)
    LABELS.forEach((label, i) => {
      const dot = document.createElement('div');
      dot.style.cssText = `
        position: absolute;
        left: ${POSITIONS[i]}%;
        top: -8px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: rgba(200,169,110,0.4);
        transform: translateX(-50%);
        transition: background 0.4s ease;
      `;
      dot.className = `axis-dot dot-${i}`;
      axisWrap.appendChild(dot);
    });

    container.appendChild(axisWrap);

    // ── Note ──
    const note = document.createElement('p');
    note.className = 'timeline-note';
    note.textContent =
      'Timeline is not proportionally spaced — the gap between days and weeks is not the same as between months and years. ' +
      'Disease progresses quietly, then rapidly.';
    container.appendChild(note);
  }

  function animateTimeline() {
    const progress = document.getElementById('timeline-progress');
    if (progress) {
      progress.style.width = '100%';
    }

    // Activate stages progressively
    STAGES.forEach((stage, i) => {
      setTimeout(() => {
        const el = document.getElementById(`stage-${stage.id}`);
        if (el) el.classList.add('active');

        const dot = document.querySelector(`.dot-${i}`);
        if (dot) dot.style.background = stage.accent;
      }, i * 400);
    });
  }

  window.addEventListener('DOMContentLoaded', buildTimeline);
  window.HealthTimeline = { animateTimeline };
})();
