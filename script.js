/* ==========================================================================
   AURA ATHLETICS // INTERACTIVE JAVASCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------------
     1. NAVIGATION & MOBILE DRAWER LOGIC
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const closeMobileMenu = document.getElementById('close-mobile-menu');
  const mobileItems = document.querySelectorAll('.mobile-item');

  // Sticky Navbar on Scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile Menu Toggles
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => mobileMenu.classList.add('open'));
  }

  if (closeMobileMenu && mobileMenu) {
    closeMobileMenu.addEventListener('click', () => mobileMenu.classList.remove('open'));
  }

  mobileItems.forEach(item => {
    item.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
    });
  });

  /* ------------------------------------------------------------------------
     2. ANIMATED STAT COUNTERS (INTERSECTION OBSERVER)
     ------------------------------------------------------------------------ */
  const statNumbers = document.querySelectorAll('.stat-number');
  let animatedStats = false;

  const animateCounters = () => {
    statNumbers.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      const duration = 1800; // ms
      const increment = target / (duration / 16);

      let current = 0;
      const updateCounter = () => {
        current += increment;
        if (current < target) {
          counter.textContent = Math.ceil(current).toLocaleString();
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString();
        }
      };
      updateCounter();
    });
  };

  const statsSection = document.getElementById('stats-counter-row');
  if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !animatedStats) {
        animatedStats = true;
        animateCounters();
      }
    }, { threshold: 0.3 });
    observer.observe(statsSection);
  }

  /* ------------------------------------------------------------------------
     3. BIO-PERFORMANCE CALCULATOR & WORKOUT BUILDER ENGINE
     ------------------------------------------------------------------------ */
  const fitnessSlider = document.getElementById('fitness-level-slider');
  const daysSlider = document.getElementById('days-slider');
  const weightInput = document.getElementById('calc-weight-input');
  const goalBtns = document.querySelectorAll('.goal-btn');

  const fitnessBadge = document.getElementById('fitness-level-badge');
  const daysBadge = document.getElementById('days-badge');

  const resLeanMass = document.getElementById('res-lean-mass');
  const resCaloricBurn = document.getElementById('res-caloric-burn');
  const resScore = document.getElementById('res-score');
  const resRecommendedTier = document.getElementById('res-recommended-tier');
  const workoutSchedulePreview = document.getElementById('workout-schedule-preview');
  const workoutTag = document.getElementById('workout-tag');

  let activeGoal = 'muscle'; // default

  // Fitness level labels
  const levelLabels = {
    1: 'LVL 1 // NOVICE',
    2: 'LVL 2 // BEGINNER',
    3: 'LVL 3 // FOUNDATIONAL',
    4: 'LVL 4 // INTERMEDIATE',
    5: 'LVL 5 // ADVANCED',
    6: 'LVL 6 // ATHLETIC',
    7: 'LVL 7 // PERFORMANCE',
    8: 'LVL 8 // PRO ATHLETE',
    9: 'LVL 9 // APEX BIO-HACKER',
    10: 'LVL 10 // OLYMPIAN'
  };

  // Workout splits database for builder
  const splitTemplates = {
    muscle: {
      tag: 'POWER HYPERTROPHY SPLIT',
      days: [
        { title: 'DAY 1: CHEST & TRICEPS (HYPERTROPHY)', desc: 'Barbell Incline Press (4x8), Cable Flyes (3x12), Skullcrushers (3x10)' },
        { title: 'DAY 2: BACK & BICEPS (POSTERIOR CHAIN)', desc: 'Heavy Conventional Deadlift (4x5), Lat Pulldowns (4x10), Hammer Curls (3x12)' },
        { title: 'DAY 3: LEGS & CORE (DELOAD INTENSITY)', desc: 'Front Squats (4x8), Romanian Deadlifts (3x10), Hanging Leg Raises (4x15)' }
      ]
    },
    shred: {
      tag: 'HIGH METABOLIC SHRED',
      days: [
        { title: 'DAY 1: FULL BODY METABOLIC CIRCUITS', desc: 'Kettlebell Swings (4x20), Assault Bike Sprints (8x30s), Burpees (4x15)' },
        { title: 'DAY 2: PUSH & CARDIO ACCELERATION', desc: 'Dumbbell Shoulder Press (4x10), Incline Treadmill Sprints, Cable Woodchoppers' },
        { title: 'DAY 3: INFRARED COLD PLUNGE & MOBILITY', desc: 'Pistol Squat Progressions, Active Fascial Release, 20 Min Ice Bath' }
      ]
    },
    power: {
      tag: 'RAW STRENGTH & OLYMPIC POWER',
      days: [
        { title: 'DAY 1: HEAVY SQUAT & BENCH (MAX EFFORT)', desc: 'Back Squat (5x3 @ 85% 1RM), Pause Bench Press (5x3), Pendlay Rows (4x6)' },
        { title: 'DAY 2: OLYMPIC CLEAN & SNATCH PULLS', desc: 'Power Cleans (5x2), Snatch High Pulls (4x3), Overhead Presses (4x5)' },
        { title: 'DAY 3: ACCESSORY HYPERTROPHY & GRIP', desc: 'Zercher Squats (3x8), Farmers Walk (4x50m), Atlas Stone Extensions (3x5)' }
      ]
    },
    hybrid: {
      tag: 'HYBRID HYBRID CONDITIONING',
      days: [
        { title: 'DAY 1: HYROX STYLE RUN & STRENGTH', desc: '1000m Erg Row, Sled Push (4x50m), Heavy Dumbbell Lunge (4x12)' },
        { title: 'DAY 2: COMBAT STRIKING & AGILITY', desc: 'Heavy Bag Rounds (6x3min), Agility Ladder Drills, Medicine Ball Slams' },
        { title: 'DAY 3: RECOVERY & METABOLIC DENSITY', desc: 'Zone 2 Heart Rate Cycling (45 min), Cold Plunge, Sauna Sweat Protocol' }
      ]
    }
  };

  const calculateMetrics = () => {
    const level = parseInt(fitnessSlider.value);
    const days = parseInt(daysSlider.value);
    const weight = parseFloat(weightInput.value) || 180;

    // Update Label Badges
    if (fitnessBadge) fitnessBadge.textContent = levelLabels[level] || `LVL ${level}`;
    if (daysBadge) daysBadge.textContent = `${days} DAYS / WEEK`;

    // Calculations
    let leanGainBase = activeGoal === 'muscle' ? 2.2 : (activeGoal === 'shred' ? 1.2 : 1.8);
    let leanMassResult = (leanGainBase * (level * 0.25) * (days / 4)).toFixed(1);

    let baseMetabolic = weight * 13;
    let activityBonus = days * 220 + level * 65;
    let totalCaloricBurn = Math.round(baseMetabolic + activityBonus);

    let performanceIndex = Math.min(99, Math.round(40 + (level * 4) + (days * 3.5)));

    let tier = 'CLUB';
    if (days >= 4 || level >= 5) tier = 'PRO ATHLETE';
    if (days >= 5 && level >= 7) tier = 'BLACK CARD VIP';

    // Render Metrics
    if (resLeanMass) resLeanMass.textContent = `+${leanMassResult} LBS`;
    if (resCaloricBurn) resCaloricBurn.textContent = `${totalCaloricBurn.toLocaleString()} KCAL`;
    if (resScore) resScore.textContent = `${performanceIndex} / 100`;
    if (resRecommendedTier) resRecommendedTier.textContent = tier;

    // Render Workout Split
    const template = splitTemplates[activeGoal] || splitTemplates.muscle;
    if (workoutTag) workoutTag.textContent = `${days}-DAY ${template.tag}`;

    if (workoutSchedulePreview) {
      workoutSchedulePreview.innerHTML = template.days.map((d) => `
        <div class="workout-day-item">
          <div class="day-title"><i class="fa-solid fa-check-circle text-lime"></i> ${d.title}</div>
          <div class="day-exercises">${d.desc}</div>
        </div>
      `).join('');
    }
  };

  // Event Listeners for Calculator
  if (fitnessSlider) fitnessSlider.addEventListener('input', calculateMetrics);
  if (daysSlider) daysSlider.addEventListener('input', calculateMetrics);
  if (weightInput) weightInput.addEventListener('input', calculateMetrics);

  goalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      goalBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeGoal = btn.getAttribute('data-goal');
      calculateMetrics();
    });
  });

  // Initial Calculation Run
  calculateMetrics();

  /* ------------------------------------------------------------------------
     4. CLASS SCHEDULE MATRIX DATA & FILTERING
     ------------------------------------------------------------------------ */
  const classesData = [
    // MON
    { day: 'Mon', time: '06:00 AM', name: 'HYPER-HIIT METABOLIC', trainer: 'Elena Rostova', cat: 'HIIT', catClass: 'cat-hiit', intensity: 5, spots: 3 },
    { day: 'Mon', time: '08:30 AM', name: 'OLYMPIC BARBELL CLUB', trainer: 'Marcus Vance', cat: 'Strength', catClass: 'cat-strength', intensity: 5, spots: 5 },
    { day: 'Mon', time: '12:00 PM', name: 'INFRARED MOBILITY & FLOW', trainer: 'Maya Sterling', cat: 'Recovery', catClass: 'cat-recovery', intensity: 2, spots: 8 },
    { day: 'Mon', time: '05:30 PM', name: 'COMBAT STRIKING & POWER', trainer: 'Jaxson Thorne', cat: 'Combat', catClass: 'cat-combat', intensity: 4, spots: 2 },
    
    // TUE
    { day: 'Tue', time: '06:30 AM', name: 'POSTERIOR CHAIN POWER', trainer: 'Marcus Vance', cat: 'Strength', catClass: 'cat-strength', intensity: 5, spots: 4 },
    { day: 'Tue', time: '09:00 AM', name: 'ASSAULT BIKE CONDITIONING', trainer: 'Elena Rostova', cat: 'HIIT', catClass: 'cat-hiit', intensity: 4, spots: 6 },
    { day: 'Tue', time: '04:00 PM', name: 'CRYOPLUNGE RECOVERY LAB', trainer: 'Maya Sterling', cat: 'Recovery', catClass: 'cat-recovery', intensity: 1, spots: 10 },
    { day: 'Tue', time: '06:00 PM', name: 'PRO BOXING CONDITIONING', trainer: 'Jaxson Thorne', cat: 'Combat', catClass: 'cat-combat', intensity: 5, spots: 1 },

    // WED
    { day: 'Wed', time: '07:00 AM', name: 'CHEST & TRICEPS HYPERTROPHY', trainer: 'Marcus Vance', cat: 'Strength', catClass: 'cat-strength', intensity: 4, spots: 5 },
    { day: 'Wed', time: '11:00 AM', name: 'FASCIAL RELEASE & DEEP STRETCH', trainer: 'Maya Sterling', cat: 'Recovery', catClass: 'cat-recovery', intensity: 1, spots: 12 },
    { day: 'Wed', time: '05:00 PM', name: 'METABOLIC ACCELERATION', trainer: 'Elena Rostova', cat: 'HIIT', catClass: 'cat-hiit', intensity: 5, spots: 3 },

    // THU
    { day: 'Thu', time: '06:00 AM', name: 'OCTAGON CONDITIONING', trainer: 'Jaxson Thorne', cat: 'Combat', catClass: 'cat-combat', intensity: 5, spots: 4 },
    { day: 'Thu', time: '08:30 AM', name: 'HEAVY DEADLIFT & BACK', trainer: 'Marcus Vance', cat: 'Strength', catClass: 'cat-strength', intensity: 5, spots: 2 },
    { day: 'Thu', time: '05:30 PM', name: 'CORE & MIDSECTION SHRED', trainer: 'Elena Rostova', cat: 'HIIT', catClass: 'cat-hiit', intensity: 3, spots: 7 },

    // FRI
    { day: 'Fri', time: '07:00 AM', name: 'FULL BODY ATHLETIC CIRCUIT', trainer: 'Elena Rostova', cat: 'HIIT', catClass: 'cat-hiit', intensity: 5, spots: 4 },
    { day: 'Fri', time: '12:00 PM', name: 'JOINT LONGEVITY LAB', trainer: 'Maya Sterling', cat: 'Recovery', catClass: 'cat-recovery', intensity: 2, spots: 9 },
    { day: 'Fri', time: '06:00 PM', name: 'FRIDAY NIGHT LIGHTS LIFT', trainer: 'Marcus Vance', cat: 'Strength', catClass: 'cat-strength', intensity: 5, spots: 3 },

    // SAT
    { day: 'Sat', time: '09:00 AM', name: 'WEEKEND WARRIOR HYBRID', trainer: 'Jaxson Thorne', cat: 'Combat', catClass: 'cat-combat', intensity: 5, spots: 6 },
    { day: 'Sat', time: '11:00 AM', name: 'COLD PLUNGE & SAUNA SOCIAL', trainer: 'Maya Sterling', cat: 'Recovery', catClass: 'cat-recovery', intensity: 1, spots: 15 },

    // SUN
    { day: 'Sun', time: '10:00 AM', name: 'RECOVERY YOGA & REGENERATION', trainer: 'Maya Sterling', cat: 'Recovery', catClass: 'cat-recovery', intensity: 1, spots: 12 },
    { day: 'Sun', time: '02:00 PM', name: 'OPEN LIFT & BIOMETRIC TESTING', trainer: 'Marcus Vance', cat: 'Strength', catClass: 'cat-strength', intensity: 3, spots: 20 }
  ];

  let selectedDay = 'Mon';
  let selectedCategory = 'All';

  const dayTabs = document.querySelectorAll('.day-tab');
  const catFilters = document.querySelectorAll('.cat-filter');
  const scheduleGrid = document.getElementById('schedule-cards-grid');

  const renderSchedule = () => {
    if (!scheduleGrid) return;

    const filtered = classesData.filter(item => {
      const dayMatch = item.day === selectedDay;
      const catMatch = selectedCategory === 'All' || item.cat === selectedCategory;
      return dayMatch && catMatch;
    });

    if (filtered.length === 0) {
      scheduleGrid.innerHTML = `
        <div class="glass-panel" style="grid-column: 1 / -1; padding: 3rem; text-align: center; color: var(--color-text-muted);">
          <i class="fa-solid fa-calendar-xmark" style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--color-lime);"></i>
          <h3>NO CLASSES FOUND FOR THIS FILTER</h3>
          <p>Try selecting another category or day of the week.</p>
        </div>
      `;
      return;
    }

    scheduleGrid.innerHTML = filtered.map((c, index) => {
      const fireIcons = Array(c.intensity).fill('<i class="fa-solid fa-fire"></i>').join('');
      return `
        <div class="glass-panel schedule-card">
          <div class="schedule-card-top">
            <span class="schedule-time">${c.time}</span>
            <span class="category-tag ${c.catClass}">${c.cat}</span>
          </div>
          <div>
            <h3 class="class-title">${c.name}</h3>
            <div class="trainer-name"><i class="fa-solid fa-user-check text-lime"></i> Coach ${c.trainer}</div>
          </div>
          <div class="schedule-card-bottom">
            <div class="intensity-stars" title="Intensity Level ${c.intensity}/5">
              ${fireIcons}
            </div>
            <div class="spots-left"><strong class="text-lime" id="spot-count-${selectedDay}-${index}">${c.spots}</strong> SPOTS LEFT</div>
            <button class="btn btn-lime btn-sm book-spot-btn" data-day="${selectedDay}" data-index="${index}" data-name="${c.name}">
              BOOK SPOT
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attach spot booking listener
    document.querySelectorAll('.book-spot-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const className = btn.getAttribute('data-name');
        const day = btn.getAttribute('data-day');
        const index = btn.getAttribute('data-index');
        const countSpan = document.getElementById(`spot-count-${day}-${index}`);

        if (countSpan) {
          let currentSpots = parseInt(countSpan.textContent);
          if (currentSpots > 0) {
            currentSpots--;
            countSpan.textContent = currentSpots;
            btn.textContent = 'RESERVED!';
            btn.style.background = 'var(--color-cyan)';
            btn.style.color = '#000';
            btn.disabled = true;
            showToast(`Spot Reserved for ${className}! Check your VIP Pass.`);
          }
        }
      });
    });
  };

  dayTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      dayTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      selectedDay = tab.getAttribute('data-day');
      renderSchedule();
    });
  });

  catFilters.forEach(cat => {
    cat.addEventListener('click', () => {
      catFilters.forEach(c => c.classList.remove('active'));
      cat.classList.add('active');
      selectedCategory = cat.getAttribute('data-category');
      renderSchedule();
    });
  });

  renderSchedule();

  /* ------------------------------------------------------------------------
     5. ELITE TRAINER PHILOSOPHY MODAL LOGIC
     ------------------------------------------------------------------------ */
  const trainerModalBackdrop = document.getElementById('trainer-modal-backdrop');
  const closeTrainerModal = document.getElementById('close-trainer-modal');
  const trainerModalBody = document.getElementById('trainer-modal-body');

  const trainerData = {
    vance: {
      name: 'MARCUS VANCE',
      title: 'HEAD OF STRENGTH & ATHLETIC PERFORMANCE',
      creds: 'CSCS / Ex-USA Weightlifting National Team',
      img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=800&auto=format&fit=crop',
      philosophy: 'Strength is the foundational prerequisite for all human movement. When you train the nervous system to handle maximal loads under strict technical velocity, muscle hypertrophy and mental resilience naturally follow.',
      stats: ['+120 Master Athletes Coached', '18 Years Elite Lifting Experience', 'Zero Tolerance Bad Form Policy']
    },
    rostova: {
      name: 'ELENA ROSTOVA',
      title: 'HEAD OF METABOLIC CONDITIONING',
      creds: 'M.Sc. Kinesiology / IFBB Pro Figure',
      img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=800&auto=format&fit=crop',
      philosophy: 'Fat loss is a byproduct of cellular energy expenditure and mitochondrial density. We do not just make you sweat; we re-program your metabolic engine for continuous post-exercise oxygen consumption (EPOC).',
      stats: ['Sub-10% Body Fat Protocols', 'Biometric Metabolic Specialist', 'DEXA Analysis Director']
    },
    thorne: {
      name: 'JAXSON THORNE',
      title: 'DIRECTOR OF COMBAT & ROTATIONAL POWER',
      creds: 'Black Belt BJJ / Ex-Pro Striker',
      img: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop',
      philosophy: 'Combat conditioning tests your psychological fortitude under physical fatigue. We train multi-planar rotation, core bracing, and explosive fast-twitch endurance.',
      stats: ['Pro MMA Conditioning Coach', 'Rotational Power Specialist', 'Fast-Twitch Fiber Pioneer']
    },
    sterling: {
      name: 'MAYA STERLING',
      title: 'DIRECTOR OF MOBILITY & RECOVERY SCIENCE',
      creds: 'Doctor of Physical Therapy (DPT) / FRC Specialist',
      img: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop',
      philosophy: 'You can only adapt to the strain you can recover from. Combining infrared sauna therapy with cold shock proteins and fascial joint mobility ensures 365-day peak performance.',
      stats: ['Cryo Protocol Developer', 'Joint Longevity Specialist', 'Recovery Lab Director']
    }
  };

  document.querySelectorAll('.view-philosophy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-trainer');
      const data = trainerData[key];

      if (data && trainerModalBody) {
        trainerModalBody.innerHTML = `
          <div style="text-align: center; margin-bottom: 1.5rem;">
            <img src="${data.img}" alt="${data.name}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 2px solid var(--color-lime); margin-bottom: 1rem;">
            <h3 style="font-size: 1.8rem; margin-bottom: 0.2rem;">${data.name}</h3>
            <div style="font-size: 0.8rem; color: var(--color-lime); font-weight: 800; letter-spacing: 0.1em; margin-bottom: 0.4rem;">${data.title}</div>
            <div style="font-size: 0.75rem; color: var(--color-text-muted);">${data.creds}</div>
          </div>
          <div style="background: rgba(0,0,0,0.4); border: 1px solid var(--border-subtle); padding: 1.2rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem;">
            <p style="font-style: italic; font-size: 0.95rem; line-height: 1.6; color: var(--color-text-main);">
              "${data.philosophy}"
            </p>
          </div>
          <div style="display: flex; flex-direction: column; gap: 0.6rem; margin-bottom: 1.5rem;">
            ${data.stats.map(s => `<div style="font-size: 0.85rem; display: flex; align-items: center; gap: 0.6rem;"><i class="fa-solid fa-check text-cyan"></i> ${s}</div>`).join('')}
          </div>
          <button class="btn btn-lime btn-full open-vip-modal">
            BOOK 1-ON-1 CONSULTATION WITH ${data.name.split(' ')[0]}
          </button>
        `;
        trainerModalBackdrop.classList.add('active');

        // Re-attach modal trigger for consultation inside modal
        trainerModalBody.querySelector('.open-vip-modal')?.addEventListener('click', () => {
          trainerModalBackdrop.classList.remove('active');
          openVipModal();
        });
      }
    });
  });

  if (closeTrainerModal && trainerModalBackdrop) {
    closeTrainerModal.addEventListener('click', () => trainerModalBackdrop.classList.remove('active'));
    trainerModalBackdrop.addEventListener('click', (e) => {
      if (e.target === trainerModalBackdrop) trainerModalBackdrop.classList.remove('active');
    });
  }

  /* ------------------------------------------------------------------------
     6. VIP FREE TRIAL PASS MULTI-STEP MODAL LOGIC
     ------------------------------------------------------------------------ */
  const vipModalBackdrop = document.getElementById('vip-modal-backdrop');
  const closeVipModal = document.getElementById('close-vip-modal');
  const openVipBtns = document.querySelectorAll('.open-vip-modal');

  const modalStep1 = document.getElementById('modal-step-1');
  const modalStep2 = document.getElementById('modal-step-2');
  const modalStepSuccess = document.getElementById('modal-step-success');

  const stepDot1 = document.getElementById('step-dot-1');
  const stepDot2 = document.getElementById('step-dot-2');

  const nextStepBtn = document.getElementById('next-step-btn');
  const prevStepBtn = document.getElementById('prev-step-btn');
  const vipPassForm = document.getElementById('vip-pass-form');

  const fullNameInput = document.getElementById('vip-full-name');
  const emailInput = document.getElementById('vip-email');
  const phoneInput = document.getElementById('vip-phone');

  const qrPassCode = document.getElementById('qr-pass-code');
  const qrUserName = document.getElementById('qr-user-name');

  const openVipModal = (preselectedPlan = null) => {
    if (vipModalBackdrop) {
      if (preselectedPlan) {
        const planInputGroup = document.getElementById('preselected-plan-group');
        const planInput = document.getElementById('vip-plan-input');
        if (planInputGroup && planInput) {
          planInputGroup.classList.remove('hidden');
          planInput.value = preselectedPlan;
        }
      }
      vipModalBackdrop.classList.add('active');
    }
  };

  openVipBtns.forEach(btn => {
    btn.addEventListener('click', () => openVipModal());
  });

  if (closeVipModal && vipModalBackdrop) {
    closeVipModal.addEventListener('click', () => vipModalBackdrop.classList.remove('active'));
    vipModalBackdrop.addEventListener('click', (e) => {
      if (e.target === vipModalBackdrop) vipModalBackdrop.classList.remove('active');
    });
  }

  // Step 1 to Step 2 Transition with Validation
  if (nextStepBtn) {
    nextStepBtn.addEventListener('click', () => {
      if (!fullNameInput.value.trim() || !emailInput.value.trim() || !phoneInput.value.trim()) {
        showToast('Please fill out all required fields (*)', 'warning');
        return;
      }

      modalStep1.classList.remove('active');
      modalStep2.classList.add('active');
      stepDot1.classList.remove('active');
      stepDot2.classList.add('active');
    });
  }

  if (prevStepBtn) {
    prevStepBtn.addEventListener('click', () => {
      modalStep2.classList.remove('active');
      modalStep1.classList.add('active');
      stepDot2.classList.remove('active');
      stepDot1.classList.add('active');
    });
  }

  // Form Submission
  if (vipPassForm) {
    vipPassForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = fullNameInput.value.trim().toUpperCase() || 'VIP ATHLETE';
      const randomId = Math.floor(10000 + Math.random() * 90000);

      if (qrPassCode) qrPassCode.textContent = `AURA-VIP-${randomId}-X`;
      if (qrUserName) qrUserName.textContent = name;

      modalStep2.classList.remove('active');
      modalStepSuccess.classList.add('active');
      showToast('VIP Pass Generated Successfully!');
    });
  }

  const closeSuccessBtn = document.getElementById('close-success-btn');
  if (closeSuccessBtn && vipModalBackdrop) {
    closeSuccessBtn.addEventListener('click', () => {
      vipModalBackdrop.classList.remove('active');
      // Reset form after delay
      setTimeout(() => {
        modalStepSuccess.classList.remove('active');
        modalStep1.classList.add('active');
        stepDot2.classList.remove('active');
        stepDot1.classList.add('active');
        vipPassForm.reset();
      }, 400);
    });
  }

  /* ------------------------------------------------------------------------
     7. MEMBERSHIP PRICING BILLING TOGGLE & SELECTION
     ------------------------------------------------------------------------ */
  const billingToggle = document.getElementById('billing-toggle');
  const priceAmounts = document.querySelectorAll('.plan-price .amount');
  const selectPlanBtns = document.querySelectorAll('.select-plan-btn');

  if (billingToggle) {
    billingToggle.addEventListener('change', () => {
      const isAnnual = billingToggle.checked;

      priceAmounts.forEach(amt => {
        const monthly = amt.getAttribute('data-monthly');
        const annual = amt.getAttribute('data-annual');
        amt.textContent = isAnnual ? annual : monthly;
      });
    });
  }

  selectPlanBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.getAttribute('data-plan');
      openVipModal(plan);
    });
  });

  /* ------------------------------------------------------------------------
     8. LIVE OPERATIONAL STATUS INDICATOR CLOCK
     ------------------------------------------------------------------------ */
  const statusText = document.getElementById('status-text');
  const statusDot = document.getElementById('status-dot');

  const updateGymStatus = () => {
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay(); // 0 = Sun, 6 = Sat

    let openHour = 5;
    let closeHour = 23;

    if (day === 0 || day === 6) {
      openHour = 6;
      closeHour = 22;
    }

    const isOpen = hour >= openHour && hour < closeHour;

    if (statusText && statusDot) {
      if (isOpen) {
        statusDot.style.background = '#00ff66';
        statusDot.style.boxShadow = '0 0 10px #00ff66';
        const formattedClose = closeHour > 12 ? `${closeHour - 12}:00 PM` : `${closeHour}:00 AM`;
        statusText.textContent = `🟢 OPEN NOW — CLOSES AT ${formattedClose}`;
      } else {
        statusDot.style.background = '#ff3333';
        statusDot.style.boxShadow = '0 0 10px #ff3333';
        const formattedOpen = openHour < 12 ? `${openHour}:00 AM` : `${openHour - 12}:00 PM`;
        statusText.textContent = `🔴 CLOSED — OPENS AT ${formattedOpen}`;
      }
    }
  };

  updateGymStatus();
  setInterval(updateGymStatus, 60000); // Check every minute

  /* ------------------------------------------------------------------------
     9. FOOTER NEWSLETTER FORM
     ------------------------------------------------------------------------ */
  const footerForm = document.getElementById('footer-subscribe-form');
  if (footerForm) {
    footerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('footer-email')?.value;
      if (email) {
        showToast(`Subscribed ${email} to VIP Bio-Updates!`);
        footerForm.reset();
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. TOAST NOTIFICATION UTILITY
     ------------------------------------------------------------------------ */
  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = type === 'success' ? 'fa-circle-check text-lime' : 'fa-triangle-exclamation text-cyan';
    
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.35s ease';
      setTimeout(() => toast.remove(), 350);
    }, 3500);
  }

  /* ------------------------------------------------------------------------
     11. DUMBBELL SCROLL DOWN WIDGET CLICK LOGIC
     ------------------------------------------------------------------------ */
  const dumbbellWidget = document.getElementById('dumbbell-scroll-widget');
  if (dumbbellWidget) {
    dumbbellWidget.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = dumbbellWidget.getAttribute('href');
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        const navHeight = navbar ? navbar.offsetHeight : 80;
        const targetPos = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  }

});
