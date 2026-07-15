// 1. Configuração Tailwind Dinâmica para o Modo Escuro
tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                comfortBeige: '#F5F5F4',
                comfortDark: '#1C1917'
            }
        }
    }
};

// 2. Alternador de Tema (Claro / Escuro)
function toggleTheme() {
    document.documentElement.classList.toggle('dark');
}

// 3. Contador do Carrinho
let cartCount = 0;
function addToCart() {
    cartCount++;
    const cartBadge = document.getElementById('cart-count');
    if (cartBadge) {
        cartBadge.innerText = cartCount;
    }
}

// 4. Leitor Dinâmico com o Cursor do Mouse (Text-to-Speech)
let isAudioActive = false;
let speechSynth = window.speechSynthesis;
let currentUtterance = null;
let lastReadText = "";

// Garante o carregamento assíncrono das vozes do sistema operacional/navegador
if (speechSynth.onvoiceschanged !== undefined) {
    speechSynth.onvoiceschanged = () => speechSynth.getVoices();
}

function toggleAudioReader() {
    isAudioActive = !isAudioActive;
    const icon = document.getElementById('audio-icon');
    
    if (!icon) return;

    if (isAudioActive) {
        icon.setAttribute('data-lucide', 'volume-2');
        icon.classList.add('text-amber-600');
        speak("Leitor de cursor ativado");
    } else {
        icon.setAttribute('data-lucide', 'volume-x');
        icon.classList.remove('text-amber-600');
        speechSynth.cancel();
    }
    
    // Força o Lucide a atualizar visualmente a tag <i> alterada
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Ouvinte de evento para capturar o elemento sob o mouse (hover)
document.addEventListener('mouseover', function(e) {
    if (!isAudioActive) return;

    const target = e.target.closest('h1, h2, h3, p, span, button, a');
    if (target) {
        // Pega o título/aria-label do botão caso ele não possua texto visível interno
        const text = target.getAttribute('title') || target.getAttribute('aria-label') || target.innerText;
        
        if (text && text.trim() !== lastReadText) {
            lastReadText = text.trim();
            speak(lastReadText);
        }
    }
});

// Cancela a fala imediatamente ao tirar o mouse do elemento
document.addEventListener('mouseout', function(e) {
    if (isAudioActive) {
        const target = e.target.closest('h1, h2, h3, p, span, button, a');
        if (target) {
            speechSynth.cancel();
            lastReadText = "";
        }
    }
});

function speak(text) {
    speechSynth.cancel(); // Zera a fila de falas anteriores para evitar sobreposição
    
    if (!text.trim()) return;

    currentUtterance = new SpeechSynthesisUtterance(text);
    currentUtterance.lang = 'pt-BR';

    const voiceGenderSelect = document.getElementById('voice-gender');
    const genderPreference = voiceGenderSelect ? voiceGenderSelect.value : 'feminina';
    
    const voices = speechSynth.getVoices();
    let chosenVoice = voices.find(v => v.lang.includes('pt-BR'));
    
    if (voices.length > 0) {
        const ptVoices = voices.filter(v => v.lang.includes('pt-BR') || v.lang.includes('pt_BR'));
        
        if (ptVoices.length > 0) {
            if (genderPreference === 'feminina') {
                chosenVoice = ptVoices.find(v => 
                    v.name.toLowerCase().includes('maria') || 
                    v.name.toLowerCase().includes('heloisa') || 
                    v.name.toLowerCase().includes('female') || 
                    v.name.toLowerCase().includes('google')
                ) || ptVoices[0];
            } else {
                chosenVoice = ptVoices.find(v => 
                    v.name.toLowerCase().includes('daniel') || 
                    v.name.toLowerCase().includes('ricardo') || 
                    v.name.toLowerCase().includes('male')
                ) || ptVoices[0];
            }
        }
    }

    if (chosenVoice) {
        currentUtterance.voice = chosenVoice;
    }

    speechSynth.speak(currentUtterance);
}

// 5. Mecanismo de Busca / Filtro em Tempo Real
function filterProducts() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    const query = searchInput.value.toLowerCase().trim();
    const cards = document.querySelectorAll('.product-card');
    let count = 0;

    cards.forEach(card => {
        const name = card.getAttribute('data-name');
        if (name && name.toLowerCase().includes(query)) {
            card.style.display = 'block';
            count++;
        } else {
            card.style.display = 'none';
        }
    });

    const resultsCountElement = document.getElementById('results-count');
    if (resultsCountElement) {
        resultsCountElement.innerText = `Mostrando ${count} produto(s)`;
    }
}

// 6. INICIALIZAÇÃO SEGURA DO LUCIDE
document.addEventListener("DOMContentLoaded", function () {
    if (window.lucide) {
        lucide.createIcons();
    }
});

// ==========================================================================
// SISTEMA DE CARRINHO DE COMPRAS COMPLETO
// ==========================================================================
let cart = [];

// Abre e fecha o painel do carrinho com efeitos de transição
function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    
    if (sidebar.classList.contains('translate-x-full')) {
        sidebar.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
    } else {
        sidebar.classList.add('translate-x-full');
        overlay.classList.add('hidden');
    }
}

// Adiciona um item ao carrinho
function addToCart(name, price, imgUrl) {
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            image: imgUrl,
            quantity: 1
        });
    }

    updateCartUI();
    
    // Abre automaticamente o carrinho ao adicionar um item (opcional para feedback visual)
    const sidebar = document.getElementById('cart-sidebar');
    if (sidebar.classList.contains('translate-x-full')) {
        toggleCart();
    }
}

// Altera a quantidade de um item (+ ou -)
function updateQuantity(name, change) {
    const item = cart.find(item => item.name === name);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(name);
            return;
        }
    }
    updateCartUI();
}

// Remove o item completamente do carrinho
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    updateCartUI();
}

// Esvazia todo o carrinho de compras
function clearCart() {
    cart = [];
    updateCartUI();
}

// Atualiza a renderização e interface do carrinho
function updateCartUI() {
    const container = document.getElementById('cart-items-container');
    const countBadge = document.getElementById('cart-count');
    const subtotalText = document.getElementById('cart-subtotal');
    
    // Calcula o total de itens e preço
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    // Atualiza o contador flutuante do cabeçalho
    if (countBadge) countBadge.innerText = totalItems;

    // Limpa o contêiner
    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = `
            <div id="cart-empty-state" class="text-center py-12 space-y-3">
                <i data-lucide="shopping-cart" class="w-12 h-12 text-stone-300 dark:text-stone-600 mx-auto"></i>
                <p class="text-stone-500 dark:text-stone-400 text-sm">Seu carrinho está vazio.</p>
            </div>
        `;
    } else {
        cart.forEach(item => {
            const itemHTML = `
                <div class="flex items-center gap-4 bg-stone-50 dark:bg-stone-950 p-3 rounded-xl border border-stone-100 dark:border-stone-800">
                    <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-lg object-cover bg-stone-200">
                    <div class="flex-1 min-w-0">
                        <h4 class="text-sm font-medium text-stone-800 dark:text-stone-100 truncate">${item.name}</h4>
                        <p class="text-xs text-amber-600 font-semibold mt-1">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                        
                        <div class="flex items-center gap-2 mt-2">
                            <button onclick="updateQuantity('${item.name}', -1)" class="w-6 h-6 rounded bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-xs font-bold flex items-center justify-center">-</button>
                            <span class="text-xs px-2 font-medium">${item.quantity}</span>
                            <button onclick="updateQuantity('${item.name}', 1)" class="w-6 h-6 rounded bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-xs font-bold flex items-center justify-center">+</button>
                        </div>
                    </div>
                    <button onclick="removeFromCart('${item.name}')" class="p-2 text-stone-400 hover:text-red-500 dark:hover:text-red-400 transition" title="Remover item">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', itemHTML);
        });
    }

    // Atualiza o valor monetário do Subtotal
    if (subtotalText) {
        subtotalText.innerText = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    }

    // Renderiza novamente os ícones do Lucide dentro dos novos itens gerados dinamicamente (ex: ícone do lixo)
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Finaliza a Compra
function checkout() {
    if (cart.length === 0) {
        alert("Adicione pelo menos um item para finalizar a compra!");
        return;
    }

    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    alert(`Compra finalizada com sucesso!\nValor total pago: R$ ${total.toFixed(2).replace('.', ',')}\n\nObrigado por comprar na ALENTO.`);
    clearCart();
    toggleCart();
}