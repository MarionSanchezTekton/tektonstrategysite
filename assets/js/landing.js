/* Tekton : animations de la page d'accueil (sans dépendance). */
(function () {
	'use strict';
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var sections = Array.prototype.slice.call(document.querySelectorAll('section.rv'));
	var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
	var progress = document.getElementById('tk-progress');
	var stepLine = document.getElementById('tk-stepline');
	var steps = document.getElementById('methode');
	var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-step]'));
	var texts = Array.prototype.slice.call(document.querySelectorAll('[data-step-text]'));

	function reveal(el) { el.classList.add('on'); }

	function count(root) {
		var els = root ? root.querySelectorAll('[data-count]') : counters;
		Array.prototype.forEach.call(els, function (el) {
			if (el.dataset.done) { return; }
			el.dataset.done = '1';
			var target = parseInt(el.getAttribute('data-count'), 10) || 0;
			if (reduce) { el.textContent = target; return; }
			var t0 = null, d = 1800;
			function step(t) {
				if (t0 === null) { t0 = t; }
				var p = Math.min(1, (t - t0) / d);
				el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
				if (p < 1) { requestAnimationFrame(step); }
			}
			requestAnimationFrame(step);
		});
	}

	if (!('IntersectionObserver' in window) || reduce) {
		sections.forEach(reveal);
		if (stepLine) { stepLine.style.transform = 'scaleX(1)'; }
		nodes.forEach(function (n) { n.classList.add('act'); });
		texts.forEach(function (n) { n.classList.add('act'); });
	} else {
		/* Les compteurs partent de 0 tant que leur section n'est pas visible. */
		counters.forEach(function (el) { el.textContent = '0'; });
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (en) {
				if (!en.isIntersecting) { return; }
				io.unobserve(en.target);
				reveal(en.target);
				count(en.target);
			});
		}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
		sections.forEach(function (s) { io.observe(s); });
	}

	var ticking = false;
	function onScroll() {
		if (ticking) { return; }
		ticking = true;
		requestAnimationFrame(function () {
			ticking = false;
			var se = document.scrollingElement || document.documentElement;
			var vh = window.innerHeight || 800;
			var max = se.scrollHeight - vh;
			if (progress) {
				progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, se.scrollTop / max)) : 0) + ')';
			}
			if (steps && stepLine && !reduce) {
				var r = steps.getBoundingClientRect();
				var lp = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / Math.max(1, r.height * 0.55)));
				stepLine.style.transform = 'scaleX(' + lp + ')';
				var on = { '1': lp > 0.02, '2': lp > 0.48, '3': lp > 0.95 };
				nodes.forEach(function (n) { n.classList.toggle('act', on[n.getAttribute('data-step')]); });
				texts.forEach(function (n) { n.classList.toggle('act', on[n.getAttribute('data-step-text')]); });
			}
		});
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll);
	onScroll();
})();
