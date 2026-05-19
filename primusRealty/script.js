document.addEventListener("DOMContentLoaded", function() {
    
    const callModal = document.getElementById("modal");
    const successModal = document.getElementById("success-modal");
    const detailsModal = document.getElementById('details-modal');
    
    function closeAllModals() {
        if(callModal) callModal.classList.remove("show");
        if(detailsModal) detailsModal.classList.remove("show");
        if(successModal) successModal.classList.remove("show");
    }

    document.querySelectorAll(".close-btn").forEach(btn => btn.addEventListener("click", closeAllModals));
    window.addEventListener("click", (e) => {
        if (e.target.classList.contains("modal")) closeAllModals();
    });

    // Окно заказа звонка
    document.querySelectorAll("#call-btn, .call-btn-extra").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            closeAllModals(); 
            if(callModal) callModal.classList.add("show");
        });
    });

    function initSubmitButtons() {
        document.querySelectorAll(".submit-action").forEach(btn => {
            btn.addEventListener("click", function(eve) {
                eve.preventDefault(); 
                closeAllModals(); 
                if(successModal) {
                    successModal.classList.add("show");
                    setTimeout(() => successModal.classList.remove("show"), 3000);
                }
            });
        });
    }
    initSubmitButtons(); 

    //ПАРСИНГ
    const catalogGrid = document.getElementById("catalog-grid");

    if (catalogGrid) {
        fetch('data.xml')
            .then(response => {
                if (!response.ok) throw new Error("Не удалось загрузить XML");
                return response.text();
            })
            .then(xmlString => {
                // Превращаем текст в XML-документ
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(xmlString, "application/xml");
                const properties = xmlDoc.getElementsByTagName("property");
                let htmlContent = ""; 

                for (let i = 0; i < properties.length; i++) {
                    const prop = properties[i];

                    const category = prop.getAttribute("category");
                    const delay = prop.getAttribute("delay");

                    const badgeNode = prop.getElementsByTagName("badge")[0];
                    const badgeClass = badgeNode.getAttribute("class") ? `class="badge ${badgeNode.getAttribute("class")}"` : 'class="badge"';
                    const badgeText = badgeNode.textContent;
                    const badgeHtml = badgeText ? `<span ${badgeClass}>${badgeText}</span>` : "";

                    const image = prop.getElementsByTagName("image")[0].textContent;
                    const title = prop.getElementsByTagName("title")[0].textContent;
                    const price = prop.getElementsByTagName("price")[0].textContent;
                    const shortInfo = prop.getElementsByTagName("short_info")[0].textContent;
                    const description = prop.getElementsByTagName("description")[0].textContent;
                    const planImage = prop.getElementsByTagName("plan_image")[0].textContent;

                    const techSpecsNodes = prop.getElementsByTagName("item");
                    let specsHtml = "";
                    for(let j = 0; j < techSpecsNodes.length; j++) {
                        let text = techSpecsNodes[j].textContent;
                        let splitText = text.split(":"); 
                        specsHtml += `<p><strong>${splitText[0]}:</strong> ${splitText[1] || ''}</p>`;
                    }

                    htmlContent += `
                        <div class="property-card animate-up" data-category="${category}" style="animation-delay: ${delay};">
                            <div class="img-wrapper">
                                ${badgeHtml}
                                <img src="${image}" class="prop-img" alt="${title}" />
                            </div>
                            <div class="prop-info">
                                <h3 class="card-title">${title}</h3>
                                <p class="prop-price card-price">${price}</p>
                                <p class="prop-details">${shortInfo}</p>
                                
                                <!-- Скрытые данные для передачи в модальное окно -->
                                <div class="hidden-details" style="display: none;">
                                    <div class="detail-grid">
                                        ${specsHtml}
                                    </div>
                                    <h4 style="margin-bottom: 10px;">Описание:</h4>
                                    <p class="detail-desc">${description}</p>
                                    <h4 class="floor-plan-title">Схема планировки:</h4>
                                    <img src="${planImage}" alt="Планировка" class="floor-plan-img" />
                                </div>
                                <button class="btn-secondary details-btn">Подробнее</button>
                            </div>
                        </div>
                    `;
                }


                catalogGrid.innerHTML = htmlContent;


                initFilters();
                initDetailsModal();

            })
            .catch(error => {
                console.error("Ошибка:", error);
                catalogGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center; color: red;'>Ошибка загрузки базы данных объектов. Запустите сайт через Live Server.</p>";
            });
    }


    function initFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const propertyCards = document.querySelectorAll('.property-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');

                const filterValue = this.getAttribute('data-filter');
                propertyCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (filterValue === 'all' || filterValue === cardCategory) {
                        card.classList.remove('hidden');
                    } else {
                        card.classList.add('hidden');
                    }
                });
            });
        });
    }


    function initDetailsModal() {
        const detailsBtns = document.querySelectorAll('.details-btn');
        const detailTitle = document.getElementById('detail-title');
        const detailPrice = document.getElementById('detail-price');
        const detailText = document.getElementById('detail-text');

        detailsBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const card = this.closest('.property-card');
                

                detailTitle.innerText = card.querySelector('.card-title').innerText;
                detailPrice.innerText = card.querySelector('.card-price').innerText;
                detailText.innerHTML = card.querySelector('.hidden-details').innerHTML;

                detailsModal.classList.add('show');
            });
        });
        

        initSubmitButtons();
    }

});