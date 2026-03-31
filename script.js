/* ===============================================
   ZAP NOTA - JavaScript
   Landing Page - Interatividade
   =============================================== */

const WAITLIST_API_URL = 'https://script.google.com/macros/s/AKfycbz4Q-_OnkyjpX2w7L4qRe1znnLzStNqbewRS16URu9Wn7wb4Cob5LjOFUx6_gb1e_kikw/exec';

document.addEventListener('DOMContentLoaded', function() {
    
    // ===============================================
    // FAQ Accordion
    // ===============================================
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {
            // Fecha os outros items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle do item atual
            item.classList.toggle('active');
        });
    });
    
    // ===============================================
    // Formulário da Waitlist
    // ===============================================
    const forms = document.querySelectorAll('#waitlist-form, #waitlist-form-bottom');
    const modal = document.getElementById('success-modal');
    const modalClose = modal.querySelector('.modal-close');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const input = form.querySelector('input[name="whatsapp"]');
            const whatsapp = input.value.trim();
            
            if (!whatsapp) {
                alert('Por favor, insira seu WhatsApp ou Email.');
                return;
            }
            
            // Validação básica de email ou telefone
            const isEmail = whatsapp.includes('@');
            const isPhone = whatsapp.length >= 10;
            
            if (!isEmail && !isPhone) {
                alert('Por favor, insira um WhatsApp ou Email válido.');
                return;
            }
            
            // Desabilitar botão durante envio
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando...';
            
            // Enviar para Google Sheets via Google Apps Script
            fetch(WAITLIST_API_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    whatsapp: whatsapp,
                    tipo: isEmail ? 'email' : 'whatsapp',
                    source: window.location.href
                })
            })
            .then(() => {
                console.log('Lead salvo:', whatsapp);
                showModal();
                input.value = '';
            })
            .catch((error) => {
                console.error('Erro ao salvar lead:', error);
                alert('Obrigado! Entraremos em contato em breve.');
                showModal();
                input.value = '';
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            });
        });
    });
    
    // ===============================================
    // Modal de Sucesso
    // ===============================================
    function showModal() {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    function hideModal() {
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
    
    // Fechar modal ao clicar no X
    modalClose.addEventListener('click', hideModal);
    
    // Fechar modal ao clicar fora
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            hideModal();
        }
    });
    
    // Fechar modal com ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            hideModal();
        }
    });
    
    // ===============================================
    // Smooth Scroll para links internos
    // ===============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                
                if (target) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = target.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // ===============================================
    // Header com background on scroll
    // ===============================================
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.style.boxShadow = '0 2px 16px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
        }
        
        lastScroll = currentScroll;
    });
    
    // ===============================================
    // Animação de entrada dos elementos
    // ===============================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observar cards de benefícios
    document.querySelectorAll('.benefit-card, .pain-card, .step, .testimonial-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });
    
    // ===============================================
    // Validação em tempo real
    // ===============================================
    const whatsappInput = document.querySelector('input[name="whatsapp"]');
    
    if (whatsappInput) {
        whatsappInput.addEventListener('input', function() {
            const value = this.value.trim();
            
            if (value.length > 0) {
                const isEmail = value.includes('@');
                const isPhone = value.replace(/\D/g, '').length >= 10;
                
                if (isEmail || isPhone) {
                    this.style.borderColor = 'var(--color-success)';
                } else {
                    this.style.borderColor = 'var(--color-gray-200)';
                }
            }
        });
    }
    
    // ===============================================
    // Carrossel de Demonstração
    // ===============================================
    const demoScreens = document.querySelectorAll('.demo-screen');
    const demoDots = document.querySelectorAll('.demo-dot');
    const prevBtn = document.querySelector('.demo-nav-btn.prev');
    const nextBtn = document.querySelector('.demo-nav-btn.next');
    let currentDemoStep = 1;
    const totalSteps = demoScreens.length;

    function showDemoStep(step) {
        // Remove active de todos
        demoScreens.forEach(screen => screen.classList.remove('active'));
        demoDots.forEach(dot => dot.classList.remove('active'));
        
        // Adiciona active ao step atual
        const targetScreen = document.querySelector(`.demo-screen[data-step="${step}"]`);
        const targetDot = document.querySelector(`.demo-dot[data-step="${step}"]`);
        
        if (targetScreen) targetScreen.classList.add('active');
        if (targetDot) targetDot.classList.add('active');
        
        currentDemoStep = step;
        
        // Atualiza estado dos botões
        if (prevBtn) prevBtn.disabled = step === 1;
        if (nextBtn) nextBtn.disabled = step === totalSteps;
    }

    // Botões de navegação
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentDemoStep > 1) {
                showDemoStep(currentDemoStep - 1);
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            if (currentDemoStep < totalSteps) {
                showDemoStep(currentDemoStep + 1);
            }
        });
    }

    // Navegação por dots
    demoDots.forEach(dot => {
        dot.addEventListener('click', function() {
            const step = parseInt(this.dataset.step);
            showDemoStep(step);
        });
    });

    // Auto-play do carrossel (opcional - desabilitado por padrão)
    // let demoAutoPlay = setInterval(() => {
    //     if (currentDemoStep < totalSteps) {
    //         showDemoStep(currentDemoStep + 1);
    //     } else {
    //         showDemoStep(1);
    //     }
    // }, 4000);

    // Pausa auto-play no hover
    // const demoCarousel = document.querySelector('.demo-carousel');
    // if (demoCarousel) {
    //     demoCarousel.addEventListener('mouseenter', () => clearInterval(demoAutoPlay));
    //     demoCarousel.addEventListener('mouseleave', () => {
    //         demoAutoPlay = setInterval(() => {
    //             if (currentDemoStep < totalSteps) {
    //                 showDemoStep(currentDemoStep + 1);
    //             } else {
    //                 showDemoStep(1);
    //             }
    //         }, 4000);
    //     });
    // }

    // ===============================================
    // Console Easter Egg
    // ===============================================
    console.log('%c⚡📄 Zap Nota', 'font-size: 24px; font-weight: bold; color: #25D366;');
    console.log('%cNotas fiscais pelo WhatsApp em 1 minuto', 'font-size: 14px; color: #666;');
    console.log('%cVisite: notazap.com.br', 'font-size: 12px; color: #999;');
    
});
