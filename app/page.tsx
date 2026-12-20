'use client';

import { useMemo, useState } from 'react';
import {
  ArrowDownToLine, ArrowUpRight, Bell, Check, CheckCircle2, ChevronDown, ChevronRight,
  CircleHelp, Clock3, FileText, Filter, LayoutDashboard, Package, Search, ShieldCheck,
  ShoppingBag, Truck, WalletCards, X
} from 'lucide-react';
import { formatMoney, order, stages, type OrderStage, type PaymentStatus } from '@/lib/data';

type FilterMode = 'all' | 'matched' | 'pending';
const stageIndex: Record<OrderStage, number> = {
  processing: 0, ready: 1, awaiting_payment: 2, paid: 3, shipping: 4, completed: 5
};

export default function Home() {
  const [stage, setStage] = useState<OrderStage>('processing');
  const [activeNav, setActiveNav] = useState<'overview' | 'items' | 'documents'>('overview');
  const [payment, setPayment] = useState<PaymentStatus>('unpaid');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [search, setSearch] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notice, setNotice] = useState('');

  const matchedCount = order.items.filter(item => item.status === 'matched').length;
  const pendingCount = order.items.length - matchedCount;
  const matchProgress = Math.round((matchedCount / order.items.length) * 100);
  const paid = payment === 'paid';
  const paymentCanChange = stage === 'awaiting_payment' || stage === 'paid';
  const currentStage = stages[stageIndex[stage]];

  const items = useMemo(() => order.items.filter(item => {
    const matchesFilter = filter === 'all' || item.status === filter;
    const q = search.trim().toLocaleLowerCase('ru');
    const matchesSearch = !q || `${item.clientName} ${item.supplierName ?? ''} ${item.supplierSku ?? ''}`
      .toLocaleLowerCase('ru').includes(q);
    return matchesFilter && matchesSearch;
  }), [filter, search]);

  function announce(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  }

  function changeStage(next: OrderStage) {
    setStage(next);
    setPayment(stageIndex[next] >= stageIndex.paid ? 'paid' : 'unpaid');
    const suffix = stageIndex[next] >= stageIndex.ready && pendingCount > 0
      ? ' Это демонстрация этапа после подбора оставшейся позиции; исходные данные не изменены.'
      : '';
    announce(`Демонстрационный статус изменён: ${stages[stageIndex[next]].label.toLowerCase()}.${suffix}`);
  }

  function togglePayment() {
    if (!paymentCanChange) return;
    const next = paid ? 'unpaid' : 'paid';
    setPayment(next);
    setStage(next === 'paid' ? 'paid' : 'awaiting_payment');
    announce(next === 'paid'
      ? 'В демо-режиме платёж отмечен как полученный.'
      : 'В демо-режиме платёж отмечен как ожидающий.');
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" onClick={() => setActiveNav("overview")} aria-label="AverDoc — к обзору заявки">
          <div className="brand-mark">a<span>.</span></div><span>Aver<span>Doc</span></span>
        </a>
        <div className="workspace-label">КАБИНЕТ ПОКУПАТЕЛЯ</div>
        <nav className="nav-list" aria-label="Основная навигация">
          <a className={`nav-item ${activeNav === "overview" ? "active" : ""}`} href="#overview" onClick={() => setActiveNav("overview")} aria-current={activeNav === "overview" ? "page" : undefined}><LayoutDashboard size={18}/><span>Обзор заявки</span></a>
          <a className={`nav-item ${activeNav === "items" ? "active" : ""}`} href="#items" onClick={() => setActiveNav("items")} aria-current={activeNav === "items" ? "page" : undefined}><Package size={18}/><span>Товарные позиции</span><span className="nav-count">{order.items.length}</span></a>
          <a className={`nav-item ${activeNav === "documents" ? "active" : ""}`} href="#documents" onClick={() => setActiveNav("documents")} aria-current={activeNav === "documents" ? "page" : undefined}><FileText size={18}/><span>Документы</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={17}/></div><b>Нужна помощь?</b>
            <p>Это демонстрационный кабинет с учебными контактами.</p>
            <a href="mailto:buyer@example.com">Связаться с нами <ArrowUpRight size={13}/></a>
          </div>
          <div className="profile"><div className="avatar">УП</div><div className="profile-info"><b>Учебный покупатель</b><span>Покупатель</span></div><ChevronDown size={15}/></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><a href="#overview">Главная</a><ChevronRight size={13}/><b>Заявка №{order.number}</b></div>
          <div className="top-actions">
            <span className="secure"><ShieldCheck size={14}/> Защищённое соединение</span>
            <div className="notification-wrap">
              <button className="icon-button" aria-label="Уведомления" aria-expanded={showNotifications} onClick={() => setShowNotifications(v => !v)}>
                <Bell size={18}/><i/>
              </button>
              {showNotifications && <div className="notification-popover" role="status"><b>Уведомления</b><p>Новых уведомлений нет.</p><span>Здесь будут отображаться изменения по заявке.</span></div>}
            </div>
          </div>
        </header>

        <div className="content" id="overview">
          <div className="page-heading">
            <div><div className="eyebrow">ВАШИ ЗАКАЗЫ <span>/</span> ЗАЯВКА</div><h1>Заявка №{order.number}</h1><p>Информация о подборе товаров, стоимости и дальнейших действиях.</p></div>
            <div className="heading-meta"><span className="meta-dot"/> Дата создания не указана</div>
          </div>

          <section className="hero-card" aria-labelledby="current-status-title">
            <div className="hero-main">
              <div className="hero-kicker"><span className="live-dot"/> ТЕКУЩИЙ СТАТУС</div>
              <div className="hero-title-row">
                <h2 id="current-status-title">{currentStage.label}</h2>
                <span className={`status-pill ${stage === 'processing' ? 'pill-amber' : stage === 'completed' ? 'pill-green' : 'pill-blue'}`}>
                  <span/>{stage === 'processing' ? 'В работе' : stage === 'completed' ? 'Завершена' : 'Демо-сценарий'}
                </span>
              </div>
              <p>{stageIndex[stage] > 0 && pendingCount > 0
                ? 'Показан следующий этап после условного завершения подбора. Исходные данные и состав заявки остаются неизменными.'
                : stage === 'processing'
                  ? 'Специалист подбирает оставшуюся позицию. Девять товаров уже найдены и включены в предварительный расчёт.'
                  : currentStage.description}</p>
              <div className="progress-meta"><span>Подобрано товарных позиций</span><b>{matchProgress}%</b></div>
              <div className="progress-track" role="progressbar" aria-label="Подобрано товарных позиций" aria-valuemin={0} aria-valuemax={100} aria-valuenow={matchProgress}>
                <div className="progress-fill" style={{width: `${matchProgress}%`}}/>
              </div>
            </div>
            <div className="hero-side">
              <div className="side-stat"><span>Подобрано позиций</span><b>{matchedCount}<small> / {order.items.length}</small></b>
                <div className="mini-bars" aria-label={`${matchedCount} из ${order.items.length} позиций подобраны`}>{order.items.map(item => <i key={item.id} className={item.status === 'pending' ? 'muted' : ''}/>)}</div>
              </div>
              <div className="side-divider"/>
              <div className="side-stat"><span>Статус оплаты</span><b className="payment-value"><span className={`payment-dot ${paid ? 'paid' : ''}`}/>{paid ? 'Оплачено' : 'Не оплачено'}</b>
                <small>{paid ? 'Отмечено в демо-режиме' : 'Ожидаем оплату после согласования'}</small>
              </div>
            </div>
          </section>

          <div className="timeline-card">
            <div className="section-head compact"><div><h3>Этапы обработки</h3><p>Следим за заявкой и сообщаем об изменениях.</p></div>
              <button className="text-button" onClick={() => setShowDemo(v => !v)} aria-expanded={showDemo}>{showDemo ? 'Скрыть демо-режим' : 'Демо-режим'} <ChevronDown size={14}/></button>
            </div>
            <div className="timeline">{stages.map((s, i) => {
              const done = i < stageIndex[stage];
              const active = i === stageIndex[stage];
              const descriptions = ['Заявка принята и проверяется','Подбор и согласование товаров','Счёт доступен для скачивания','Платёж отмечен как полученный','Подготовка и передача заказа','Заказ исполнен'];
              return <div className={`timeline-step ${done ? 'done' : ''} ${active ? 'current' : ''}`} key={s.id} aria-current={active ? 'step' : undefined}>
                <div className="step-marker">{done ? <Check size={13}/> : i + 1}</div><div><b>{s.label}</b><span>{descriptions[i]}</span></div>
              </div>;
            })}</div>
            {showDemo && <div className="demo-panel">
              <div><b>Демонстрация состояний</b><span>Изменения действуют только в этой вкладке и не меняют исходную заявку.</span></div>
              <div className="demo-controls">
                <label className="sr-only" htmlFor="demo-stage">Этап заявки</label>
                <select id="demo-stage" value={stage} onChange={e => changeStage(e.target.value as OrderStage)}>{stages.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
                <button onClick={togglePayment} disabled={!paymentCanChange} title={!paymentCanChange ? 'Переключение оплаты доступно на этапе «Ожидает оплаты»' : 'Изменить демонстрационный статус оплаты'}>
                  Оплата: {paid ? 'оплачено' : 'не оплачено'}
                </button>
              </div>
              {!paymentCanChange && <small className="demo-hint">Статус оплаты можно переключить на этапе «Ожидает оплаты».</small>}
              {pendingCount > 0 && stageIndex[stage] >= stageIndex.ready && <small className="demo-hint">В этом демонстрационном сценарии предполагается, что последняя позиция уже подобрана. Цена не выдумывается, сумма остаётся предварительной.</small>}
            </div>}
          </div>

          <div className="summary-grid">
            <section className="panel total-panel"><div className="panel-label"><WalletCards size={16}/> ПРЕДВАРИТЕЛЬНАЯ СТОИМОСТЬ</div>
              <div className="total-number">{formatMoney(order.totalKopecks)}</div>
              <div className="total-note"><span className="info-dot">i</span> Сумма по {matchedCount} подобранным позициям</div>
              <div className="total-warning">Одна позиция ещё подбирается. Итоговая стоимость может измениться после её согласования.</div>
              <div className="total-footer"><span>Не является окончательным счётом</span><span>RUB · ₽</span></div>
            </section>
            <section className="panel next-panel"><div className="panel-label"><Clock3 size={16}/> ЧТО ДАЛЬШЕ</div>
              <h3>{stage === 'processing' ? 'Завершаем подбор' : stage === 'ready' ? 'Проверьте предложение' : stage === 'awaiting_payment' ? 'Ожидаем оплату' : stage === 'paid' ? 'Готовим заказ' : stage === 'shipping' ? 'Заказ в пути' : 'Заказ завершён'}</h3>
              <p>{stage === 'processing' ? 'Сейчас от вас ничего не требуется. Мы сообщим, когда подберём оставшийся товар.' : stage === 'awaiting_payment' ? 'Проверьте счёт. В этом прототипе платёж не принимается, а статус меняется только в демо-режиме.' : stageIndex[stage] > 0 && pendingCount > 0 ? 'Это условный сценарий для демонстрации интерфейса после подбора всех позиций.' : 'Информация обновляется по мере прохождения этапов обработки.'}</p>
              <div className="next-footer"><span className="next-icon"><Truck size={17}/></span><span>Срок отгрузки зависит от наличия товара у поставщика.</span></div>
            </section>
          </div>

          <section className="panel items-panel" id="items">
            <div className="section-head"><div><div className="panel-label"><ShoppingBag size={16}/> СОСТАВ ЗАЯВКИ</div><h3>Товарные позиции <span className="count-badge">{order.items.length}</span></h3><p>Сопоставление вашей заявки с предложениями поставщиков.</p></div>
              <div className="table-tools">
                <label className="search-box"><Search size={15}/><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Найти товар..." aria-label="Поиск товарных позиций"/></label>
                <label className="filter-box"><Filter size={14}/><select value={filter} onChange={e => setFilter(e.target.value as FilterMode)} aria-label="Фильтр позиций"><option value="all">Все позиции</option><option value="matched">Подобраны</option><option value="pending">Ожидают подбора</option></select></label>
              </div>
            </div>
            <div className="table-wrap" role="region" aria-label="Таблица товарных позиций" tabIndex={0}>
              <table><thead><tr><th scope="col">ПОЗИЦИЯ В ЗАЯВКЕ</th><th scope="col">ПРЕДЛОЖЕНИЕ ПОСТАВЩИКА</th><th scope="col">КОЛ-ВО</th><th scope="col">ЦЕНА / ЕД.</th><th scope="col">СУММА</th><th scope="col">ОТГРУЗКА</th></tr></thead>
                <tbody>{items.map(item => <tr key={item.id} className={item.status === 'pending' ? 'pending-row' : ''}>
                  <td><div className="item-title">{item.clientName}</div><div className="item-sub">Запрошенная позиция · №{String(item.id).padStart(2, '0')}</div></td>
                  <td>{item.supplierName ? <><div className="supplier-title">{item.supplierName}</div><div className="item-sub">Артикул {item.supplierSku}</div></> : <span className="awaiting-match"><Clock3 size={13}/> Подбираем аналог</span>}</td>
                  <td className="quantity">{item.quantity} <span>{item.unit}</span></td><td className="money">{formatMoney(item.unitPriceKopecks)}</td><td className="money strong">{formatMoney(item.lineTotalKopecks)}</td>
                  <td>{item.shippingEta ? <span className="eta"><Truck size={13}/>{item.shippingEta}</span> : <span className="unknown">Уточняется</span>}</td>
                </tr>)}</tbody>
              </table>
              {items.length === 0 && <div className="empty-state" role="status">Ничего не найдено. Попробуйте изменить запрос или фильтр.</div>}
            </div>
            <div className="table-footer"><span>Показано {items.length} из {order.items.length} позиций</span><span><span className="legend-dot green"/> Подобрано <span className="legend-dot amber"/> Ожидает подбора</span></div>
          </section>

          <div className="bottom-grid">
            <section className="panel documents-panel" id="documents"><div className="panel-label"><FileText size={16}/> ДОКУМЕНТЫ</div><h3>Счёт на оплату</h3>
              <p>Учебный документ по заявке №{order.number}. Данные вымышленные, счёт не предназначен для оплаты.</p>
              <div className="invoice-file"><div className="pdf-icon">PDF</div><div className="file-info"><b>Счёт {order.invoice.number}</b><span>PDF-документ · учебный</span></div>
                <a className="download-button" href="/materials/invoice-demo.pdf" download="invoice-demo.pdf" aria-label="Скачать счёт"><ArrowDownToLine size={17}/></a>
              </div>
              <a className="download-link" href="/materials/invoice-demo.pdf" download="invoice-demo.pdf">Скачать счёт <ArrowDownToLine size={14}/></a>
            </section>
            <section className="panel requisites-panel"><div className="section-head compact"><div><div className="panel-label">ПОКУПАТЕЛЬ / ПЛАТЕЛЬЩИК</div><h3>Реквизиты компании</h3></div>
                <button className="icon-button subtle" onClick={() => setShowDetails(v => !v)} aria-label={showDetails ? 'Скрыть реквизиты' : 'Показать реквизиты'} aria-expanded={showDetails}>{showDetails ? <X size={17}/> : <ChevronDown size={17}/>}</button>
              </div>
              <b className="company-name">{order.payer.name}</b><div className="requisite-line"><span>ИНН</span><b>{order.payer.inn}</b></div><div className="requisite-line"><span>КПП</span><b>{order.payer.kpp}</b></div>
              {showDetails && <div className="extra-details"><div className="requisite-line"><span>Адрес</span><b>{order.payer.address}</b></div><div className="requisite-line"><span>Email</span><b>{order.payer.email}</b></div></div>}
              <button className="details-link" onClick={() => setShowDetails(v => !v)} aria-expanded={showDetails}>{showDetails ? 'Скрыть реквизиты' : 'Все реквизиты'} <ChevronDown size={13}/></button>
            </section>
          </div>

          <footer className="footer"><div className="footer-brand"><div className="brand-mark small">a<span>.</span></div><span>Документооборот без лишнего.</span></div><span>© 2026 AverDoc · Демонстрационный кабинет</span><a href="mailto:buyer@example.com">Поддержка</a></footer>
        </div>
      </section>
      {notice && <div className="toast" role="status" aria-live="polite"><CheckCircle2 size={17}/>{notice}</div>}
      <div className="demo-disclaimer">ДЕМО · УЧЕБНЫЕ ДАННЫЕ</div>
    </main>
  );
}
