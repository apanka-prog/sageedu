/* ---- Navigation ---- */

const nav       = document.getElementById('site-nav');
const navMobile = document.getElementById('nav-mobile');

// Add a shadow to the nav once the page is scrolled
window.addEventListener('scroll', function() {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// Open or close the mobile menu, and stop the page scrolling behind it
function setMobileNav(open) {
  navMobile.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

document.getElementById('hamburger').addEventListener('click', function() {
  setMobileNav(!navMobile.classList.contains('open'));
});

// The close button and every link in the menu close it
navMobile.querySelectorAll('a, .nav-mobile-close').forEach(function(el) {
  el.addEventListener('click', function() {
    setMobileNav(false);
  });
});

// Services and Who We Serve open their links when tapped.
// Opening one closes the other, so the menu stays short.
const mobileGroups = navMobile.querySelectorAll('.nav-mobile-group');

mobileGroups.forEach(function(group) {
  group.querySelector('.nav-mobile-toggle').addEventListener('click', function() {
    const opening = !group.classList.contains('open');

    mobileGroups.forEach(function(other) {
      const open = other === group && opening;
      other.classList.toggle('open', open);
      other.querySelector('.nav-mobile-toggle').setAttribute('aria-expanded', open);
    });
  });
});


/* ---- Dropdown menus on touch screens ---- */

// The first tap opens the list, a second tap follows the link.
// With a mouse, CSS :hover opens them.
const dropdowns = document.querySelectorAll('.nav-dropdown');

dropdowns.forEach(function(dropdown) {
  const link = dropdown.querySelector('a');
  let touched = false;

  link.addEventListener('pointerdown', function(e) {
    touched = e.pointerType === 'touch';
  });

  link.addEventListener('click', function(e) {
    if (touched && !dropdown.classList.contains('open')) {
      e.preventDefault();
      e.stopImmediatePropagation();   // Skips the smooth scroll below
      dropdown.classList.add('open');
    } else {
      dropdown.classList.remove('open');
    }
  });
});

// Tapping anywhere else closes an open list
document.addEventListener('pointerdown', function(e) {
  dropdowns.forEach(function(dropdown) {
    if (!dropdown.contains(e.target)) dropdown.classList.remove('open');
  });
});


/* ---- Smooth scroll to sections on the same page ---- */

// Every link that starts with #, except placeholder links that are only "#"
document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(function(link) {
  link.addEventListener('click', function(e) {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;

    e.preventDefault();

    // Stop below the fixed nav, with a little breathing room
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 16,
      behavior: 'smooth'
    });
  });
});


/* ---- Rotating client types in the hero (home page only) ---- */

const rotatingEl = document.getElementById('rotating-text');

if (rotatingEl) {
  const phrases = [
    'EdTech Companies',
    'Publishers & Authors',
    'Education Startups',
    'Small Education Businesses'
  ];
  let currentPhrase = 0;

  // Every 3.2 seconds: fade out, swap the text, fade back in
  setInterval(function() {
    rotatingEl.classList.add('fade-out');

    setTimeout(function() {
      currentPhrase = (currentPhrase + 1) % phrases.length;
      rotatingEl.textContent = phrases[currentPhrase];
      rotatingEl.classList.remove('fade-out');
    }, 450);
  }, 3200);
}


/* ---- Testimonials slider (home page only) ---- */

const track = document.getElementById('testimonials-track');

if (track) {
  const dots = document.querySelectorAll('.t-dot');
  const quotes = track.querySelectorAll('.testimonial-quote');
  let currentSlide = 0;
  let autoSlide;

  function goToSlide(index) {
    currentSlide = index;
    track.style.transform = 'translateX(-' + index * 100 + '%)';

    dots.forEach(function(dot, i) {
      dot.classList.toggle('active', i === index);
    });
  }

  // Longer quotes stay up longer: 0.4 seconds per word, and at least 10 seconds
  function readingTime(quote) {
    const words = quote.textContent.trim().split(/\s+/).length;
    return Math.max(10000, words * 400);
  }

  // Move to the next slide once there was time to read this one,
  // back to the first after the last
  function startAutoSlide() {
    autoSlide = setTimeout(function() {
      goToSlide((currentSlide + 1) % dots.length);
      startAutoSlide();
    }, readingTime(quotes[currentSlide]));
  }

  // Clicking a dot goes to that slide and restarts its reading time
  dots.forEach(function(dot, i) {
    dot.addEventListener('click', function() {
      clearTimeout(autoSlide);
      goToSlide(i);
      startAutoSlide();
    });
  });

  startAutoSlide();
}


/* ---- Message after the contact form is sent ---- */

// form-handler.php sends visitors back with ?sent=true or ?sent=error
const sentStatus = new URLSearchParams(window.location.search).get('sent');

if (sentStatus === 'true' || sentStatus === 'error') {
  const success = sentStatus === 'true';

  const toast = document.createElement('div');
  toast.className = 'form-toast ' + (success ? 'toast-success' : 'toast-error');
  toast.textContent = success
    ? '✓  Message sent! Lisa will be in touch within 2 business days.'
    : '✕  Something went wrong. Please email info@sageeducon.com directly.';
  document.body.appendChild(toast);

  // The short delay lets the browser register the element before animating it
  setTimeout(function() {
    toast.classList.add('toast-visible');
  }, 100);

  // Hide it after 6 seconds, then remove it once it has faded out
  setTimeout(function() {
    toast.classList.remove('toast-visible');
    setTimeout(function() {
      toast.remove();
    }, 400);
  }, 6000);

  // Scroll down to the contact form
  const contactSection = document.getElementById('contact');
  if (contactSection) {
    setTimeout(function() {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  }

  // Clean the URL so refreshing doesn't show the message again
  window.history.replaceState({}, document.title, window.location.pathname);
}


/* ---- Topic filter (blog.html only) ---- */

const filterButtons = document.querySelectorAll('.filter-tag');

filterButtons.forEach(function(button) {
  button.addEventListener('click', function() {
    filterButtons.forEach(function(btn) {
      btn.classList.toggle('active', btn === button);
    });

    // Show the cards whose tag matches the button label, or all of them
    const filter = button.textContent.trim();

    document.querySelectorAll('.blog-card').forEach(function(card) {
      const tag = card.querySelector('.blog-tag').textContent.trim();
      card.style.display = (filter === 'All' || tag === filter) ? '' : 'none';
    });
  });
});
