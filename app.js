(function () {
  document.documentElement.classList.add('js-ready');

  /* 1. Mobile Navigation Drawer */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 2. Savings Calculator + Visual Comparison Bars + Keeper State */
  const slider = document.getElementById('spendRange');
  const spendDisplay = document.getElementById('spendDisplay');
  const annualSavings = document.getElementById('annualSavings');
  const paybackText = document.getElementById('paybackText');
  const saasBarLabel = document.getElementById('saasBarLabel');
  const saasBarFill = document.getElementById('saasBarFill');
  const vpsBarFill = document.getElementById('vpsBarFill');
  const keeperCaption = document.getElementById('calcKeeperCaption');
  const keeperMouth = document.getElementById('calcKeeperMouth');
  const calcSvgBill = document.getElementById('calcSvgBill');
  const presetBtns = document.querySelectorAll('.preset-btn');

  const vpsMonthly = 12;
  const setupFee = 299;

  function updateCalculator(val) {
    if (!slider) return;
    const current = Number(val !== undefined ? val : slider.value);
    const monthlySaved = Math.max(0, current - vpsMonthly);
    const yearly = monthlySaved * 12;
    const monthsToPayback = monthlySaved > 0 ? (setupFee / monthlySaved).toFixed(1) : '—';

    if (spendDisplay) spendDisplay.textContent = '$' + current.toLocaleString() + ' / mo';
    if (annualSavings) annualSavings.textContent = '$' + yearly.toLocaleString() + ' / yr';
    if (paybackText) {
      paybackText.innerHTML =
        'Beta setup ($299) pays for itself in ~<strong>' +
        monthsToPayback +
        (monthsToPayback === '1.0' ? ' month</strong>.' : ' months</strong>.');
    }

    if (saasBarLabel) saasBarLabel.textContent = '$' + current.toLocaleString() + '/mo';
    if (saasBarFill) {
      const pct = Math.min(100, Math.max(12, Math.round((current / 1500) * 100)));
      saasBarFill.style.width = pct + '%';
    }
    if (vpsBarFill) {
      const vpsPct = Math.max(3, Math.round((vpsMonthly / Math.max(current, 120)) * 100));
      vpsBarFill.style.width = Math.min(24, vpsPct) + '%';
    }

    presetBtns.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.spend) === current);
    });

    if (calcSvgBill) calcSvgBill.textContent = '$' + current.toLocaleString() + '/MO';

    if (keeperCaption && keeperMouth) {
      if (current >= 700) {
        keeperCaption.textContent = 'Too much rent.';
        keeperMouth.setAttribute('d', 'M77 45 h10');
      } else if (current >= 300) {
        keeperCaption.textContent = 'Clean math.';
        keeperMouth.setAttribute('d', 'M76 44 q6 3.5 12 0');
      } else {
        keeperCaption.textContent = 'Still pays fast.';
        keeperMouth.setAttribute('d', 'M77 44 q5 2.5 10 0');
      }
    }
  }

  if (slider) {
    slider.addEventListener('input', () => updateCalculator());
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        slider.value = btn.dataset.spend;
        updateCalculator(btn.dataset.spend);
      });
    });
    updateCalculator();
  }

  /* 3. Interactive Architecture Layer Inspector */
  const stackLayers = {
    cloud: {
      badge: 'LAYER 01 • OWNERSHIP',
      title: 'Your Own Cloud VPS (Hetzner / DO / AWS)',
      desc: 'Deployed directly inside your cloud account on a 2 vCPU / 4 GB RAM Ubuntu VPS. You hold root SSH access, DNS, and billing from day one.',
      specs: [
        ['Host Provider', 'Hetzner (~€5–€7/mo) or DigitalOcean (~$12–$24/mo)'],
        ['Access Control', '100% customer-owned root + SSH keys'],
        ['Firewall', 'UFW locked down to ports 22, 80, 443']
      ]
    },
    caddy: {
      badge: 'LAYER 02 • EDGE PROXY',
      title: 'Caddy Reverse Proxy + Auto-HTTPS',
      desc: 'Terminates TLS automatically for your custom subdomain (e.g. automations.yourcompany.com) and passes clean proxy headers so production webhooks never fail.',
      specs: [
        ['TLS Certificates', 'Automatic Let’s Encrypt provisioning & renewal'],
        ['Endpoint', 'automations.yourcompany.com'],
        ['Webhook Routing', 'Dedicated WEBHOOK_URL + forwarded headers']
      ]
    },
    n8n: {
      badge: 'LAYER 03 • EXECUTION',
      title: 'n8n Main + Dedicated Queue Worker',
      desc: 'Separates the editor UI and incoming webhooks from heavy background execution so sudden webhook bursts never freeze your dashboard.',
      specs: [
        ['Mode', 'EXECUTIONS_MODE=queue (main + n8n-worker)'],
        ['Memory Guardrails', 'Container memory caps + 7d / 10k run pruning'],
        ['Error Alerting', 'Global Error Trigger -> Slack / Discord / Email']
      ]
    },
    redis: {
      badge: 'LAYER 04 • QUEUE BROKER',
      title: 'Redis 7 Job Queue',
      desc: 'Buffers incoming trigger payloads and distributes jobs reliably to workers—eliminating dropped triggers during traffic spikes.',
      specs: [
        ['Engine', 'Redis 7 (Bull queue broker)'],
        ['Purpose', 'Concurrent webhook buffering & retry coordination'],
        ['Isolation', 'Internal Docker network only (never exposed)']
      ]
    },
    postgres: {
      badge: 'LAYER 05 • STORAGE',
      title: 'PostgreSQL 16 Database',
      desc: 'Replaces single-file SQLite so concurrent workflow runs never trigger database lock errors or corrupt execution state.',
      specs: [
        ['Engine', 'PostgreSQL 16'],
        ['Why Not SQLite', 'Zero database-locked crashes under parallel load'],
        ['Credentials', 'Encrypted via pinned N8N_ENCRYPTION_KEY']
      ]
    },
    backups: {
      badge: 'LAYER 06 • DISASTER RECOVERY',
      title: 'Encrypted Off-Site Backups + Restore Drill',
      desc: 'Automated daily PostgreSQL dumps paired with your N8N_ENCRYPTION_KEY synced off-server to S3 or Backblaze B2—plus a live restore drill before handover.',
      specs: [
        ['Schedule', 'Automated daily cron + off-site rclone sync'],
        ['Key Safety', 'Pairs DB dump with N8N_ENCRYPTION_KEY'],
        ['Verification', 'Full restore tested cleanly before Day 5 sign-off']
      ]
    },
    alerts: {
      badge: 'LAYER 07 • OBSERVABILITY',
      title: 'Zero-Silent-Failure Alerts & Disk Guardrails',
      desc: 'Global Error Trigger alerts Slack, Discord, or email the moment any workflow fails, while automated execution pruning and container memory caps protect VPS storage.',
      specs: [
        ['Error Trigger', 'Instant Slack / Discord / Email failure notifications'],
        ['Disk Guardrails', 'Auto-pruning (7 days / 10,000 runs max)'],
        ['Memory Caps', 'Per-container resource limits prevent OOM freezes']
      ]
    }
  };

  const stackItems = document.querySelectorAll('.stack-item');
  const layerButtons = document.querySelectorAll('.stack-layer');
  const pipeNodes = document.querySelectorAll('#archPipeline .pipe-node');
  const inspectorBadge = document.getElementById('inspectorBadge');
  const inspectorTitle = document.getElementById('inspectorTitle');
  const inspectorDesc = document.getElementById('inspectorDesc');
  const inspectorSpecs = document.getElementById('inspectorSpecs');

  function renderSpecsHtml(specs) {
    return specs
      .map(
        ([label, val]) =>
          '<div><span>' + label + '</span><strong>' + val + '</strong></div>'
      )
      .join('');
  }

  function selectLayer(key) {
    const data = stackLayers[key];
    if (!data) return;

    const specsHtml = renderSpecsHtml(data.specs);

    stackItems.forEach((item) => {
      const isActive = item.dataset.layer === key;
      item.classList.toggle('active', isActive);
      const inline = item.querySelector('.stack-inline-detail');
      if (inline) {
        if (isActive) {
          inline.innerHTML =
            '<p class="inline-desc">' +
            data.desc +
            '</p><div class="inspector-specs">' +
            specsHtml +
            '</div>';
        } else {
          inline.innerHTML = '';
        }
      }
    });

    layerButtons.forEach((btn) => {
      const isActive = btn.dataset.layer === key;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    pipeNodes.forEach((node) => {
      node.classList.toggle('active', node.dataset.layer === key);
    });

    if (inspectorBadge) inspectorBadge.textContent = data.badge;
    if (inspectorTitle) inspectorTitle.textContent = data.title;
    if (inspectorDesc) inspectorDesc.textContent = data.desc;
    if (inspectorSpecs) inspectorSpecs.innerHTML = specsHtml;
  }

  layerButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectLayer(btn.dataset.layer));
  });

  pipeNodes.forEach((node) => {
    node.addEventListener('click', () => selectLayer(node.dataset.layer));
  });

  selectLayer('cloud');

  /* 4. Accessible FAQ Accordion */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* 5. Lightweight Scroll Reveal */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }
})();
