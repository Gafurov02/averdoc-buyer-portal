'use client';

import { useMemo, useState } from 'react';
import {
  ArrowDownToLine, ArrowUpRight, Bell, Check, CheckCircle2, ChevronDown, ChevronRight,
  CircleHelp, Clock3, FileText, Filter, LayoutDashboard, Package, Search, ShieldCheck,
  ShoppingBag, Truck, WalletCards, X
} from 'lucide-react';
import { formatMoney, order, stages, type OrderStage, type PaymentStatus } from '@/lib/data';

type FilterMode = 'all' | 'matched' | 'pending';
const stageIndex: Record<OrderStage, number> = { processing: 0, ready: 1, awaiting_payment: 2, paid: 3, shipping: 4, completed: 5 };

export default function Home() {
  const [stage, setStage] = useState<OrderStage>('processing');
  const [payment, setPayment] = useState<PaymentStatus>('unpaid');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [search, setSearch] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [notice, setNotice] = useState('');

  const items = useMemo(() => order.items.filter(item => {
    const matchesFilter = filter === 'all' || item.status === filter;
    const q = search.trim().toLocaleLowerCase('ru');
    const matchesSearch = !q || `${item.clientName} ${item.supplierName ?? ''} ${item.supplierSku ?? ''}`.toLocaleLowerCase('ru').includes(q);
    return matchesFilter && matchesSearch;
  }), [filter, search]);

  const currentStage = stages[stageIndex[stage]];
  const matchedCount = order.items.filter(i => i.status === 'matched').length;
  const paid = payment === 'paid';

  function changeStage(next: OrderStage) {
    setStage(next);
    if (next === 'paid' || next === 'shipping' || next === 'completed') setPayment('paid');
    if (next === 'awaiting_payment' || next === 'ready' || next === 'processing') setPayment('unpaid');
    setNotice(`Демонстрационный статус изменён: ${stages[stageIndex[next]].label.toLowerCase()}.`);
    window.setTimeout(() => setNotice(''), 3200);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">a<span>.</span></div><span>Aver<span>Doc</span></span></div>
        <div className="workspace-label">КАБИНЕТ ПОКУПАТЕЛЯ</div>
        <nav className="nav-list">
          <a className="nav-item active" href="#overview"><LayoutDashboard size={18}/><span>Обзор заявки</span></a>
          <a className="nav-item" href="#items"><Package size={18}/><span>Товарные позиции</span><span className="nav-count">10</span></a>
          <a className="nav-item" href="#documents"><FileText size={18}/><span>Документы</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Нужна помощь?</b><p>Мы поможем разобраться с заявкой.</p><a href="mailto:buyer@example.com">Связаться с нами <ArrowUpRight size={13}/></a></div>
          <div className="profile"><div className="avatar">УП</div><div className="profile-info"><b>Учебный покупатель</b><span>Покупатель</span></div><ChevronDown size={15}/></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="breadcrumb">Главная <ChevronRight size={13}/> <b>Заявка №{order.number}</b></div><div className="top-actions"><span className="secure"><ShieldCheck size={14}/> Защищённое соединение</span><button className="icon-button" aria-label="Уведомления"><Bell size={18}/><i/></button></div></header>

        <div className="content" id="overview">
          <div className="page-heading"><div><div className="eyebrow">ВАШИ ЗАКАЗЫ <span>/</span> ЗАЯВКА</div><h1>Заявка №{order.number}</h1><p>Информация о подборе товаров, стоимости и дальнейших действиях.</p></div><div className="heading-meta"><span className="meta-dot"/> Дата создания не указана</div></div>

          <section className="hero-card">
            <div className="hero-main"><div className="hero-kicker"><span className="live-dot"/> ТЕКУЩИЙ СТАТУС</div><div className="hero-title-row"><h2>{currentStage.label}</h2><span className={`status-pill ${stage === 'processing' ? 'pill-amber' : stage === 'completed' ? 'pill-green' : 'pill-blue'}`}><span/> {stage === 'processing' ? 'В работе' : stage === 'completed' ? 'Завершена' : 'Выполняется'}</span></div><p>{stage === 'processing' ? 'Специалист подбирает оставшуюся позицию. Девять товаров уже найдены и включены в предварительный расчёт.' : currentStage.description}</p><div className="progress-meta"><span>Прогресс обработки</span><b>{stage === 'processing' ? '90%' : `${Math.round(((stageIndex[stage] + 1) / stages.length) * 100)}%`}</b></div><div className="progress-track"><div className="progress-fill" style={{width: `${stage === 'processing' ? 90 : ((stageIndex[stage] + 1) / stages.length) * 100}%`}}/></div></div>
            <div className="hero-side"><div className="side-stat"><span>Подобрано позиций</span><b>{matchedCount}<small> / {order.items.length}</small></b><div className="mini-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i className="muted"/><i className="muted"/></div></div><div className="side-divider"/><div className="side-stat"><span>Статус оплаты</span><b className="payment-value"><span className={`payment-dot ${paid ? 'paid' : ''}`}/>{paid ? 'Оплачено' : 'Не оплачено'}</b><small>{paid ? 'Платёж подтверждён' : 'Ожидаем оплату после согласования'}</small></div></div>
          </section>

          <div className="timeline-card"><div className="section-head compact"><div><h3>Этапы обработки</h3><p>Следим за заявкой и сообщаем об изменениях.</p></div><button className="text-button" onClick={() => setShowDemo(v => !v)}>{showDemo ? 'Скрыть демо-режим' : 'Демо-режим'} <ChevronDown size={14}/></button></div>
            <div className="timeline">{stages.map((s, i) => { const done = i < stageIndex[stage] || stage === 'processing' && i === 0; const active = i === stageIndex[stage]; return <div className={`timeline-step ${done ? 'done' : ''} ${active ? 'current' : ''}`} key={s.id}><div className="step-marker">{done ? <Check size={13}/> : i + 1}</div><div><b>{s.label}</b><span>{i === 0 ? 'Заявка принята и проверяется' : i === 1 ? 'Подбор и согласование товаров' : i === 2 ? 'Счёт доступен для скачивания' : 'Подготовка к отгрузке'}</span></div></div>; })}</div>
            {showDemo && <div className="demo-panel"><div><b>Демонстрация состояний</b><span>Переключайте этапы, чтобы показать проверяющему поведение интерфейса.</span></div><div className="demo-controls"><select aria-label="Статус заявки" value={stage} onChange={e => changeStage(e.target.value as OrderStage)}>{stages.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select><button onClick={() => { setPayment(p => p === 'paid' ? 'unpaid' : 'paid'); setNotice('Статус оплаты изменён отдельно от этапа обработки.'); window.setTimeout(() => setNotice(''), 3200); }}>Оплата: {paid ? 'оплачено' : 'не оплачено'}</button></div></div>}
          </div>

          <div className="summary-grid">
            <section className="panel total-panel"><div className="panel-label"><WalletCards size={16}/> ПРЕДВАРИТЕЛЬНАЯ СТОИМОСТЬ</div><div className="total-number">{formatMoney(order.totalKopecks)}</div><div className="total-note"><span className="info-dot">i</span> Сумма по 9 подобранным позициям</div><div className="total-warning">Одна позиция ещё подбирается. Итоговая стоимость может измениться после её согласования.</div><div className="total-footer"><span>Не является окончательным счётом</span><span>RUB · ₽</span></div></section>
            <section className="panel next-panel"><div className="panel-label"><Clock3 size={16}/> ЧТО ДАЛЬШЕ</div><h3>{stage === 'processing' ? 'Завершаем подбор' : stage === 'ready' ? 'Проверьте предложение' : stage === 'awaiting_payment' ? 'Ожидаем оплату' : stage === 'paid' ? 'Готовим заказ' : stage === 'shipping' ? 'Заказ в пути' : 'Заказ завершён'}</h3><p>{stage === 'processing' ? 'Сейчас от вас ничего не требуется. Мы сообщим, когда подберём оставшийся товар.' : stage === 'awaiting_payment' ? 'После проверки счёта можно будет перейти к оплате. Документ учебный и не предназначен для реального платежа.' : 'Информация обновляется по мере прохождения этапов обработки.'}</p><div className="next-footer"><span className="next-icon"><Truck size={17}/></span><span>Срок отгрузки зависит от наличия товара у поставщика.</span></div></section>
          </div>

          <section className="panel items-panel" id="items"><div className="section-head"><div><div className="panel-label"><ShoppingBag size={16}/> СОСТАВ ЗАЯВКИ</div><h3>Товарные позиции <span className="count-badge">10</span></h3><p>Сопоставление вашей заявки с предложениями поставщиков.</p></div><div className="table-tools"><label className="search-box"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Найти товар..."/></label><label className="filter-box"><Filter size={14}/><select value={filter} onChange={e => setFilter(e.target.value as FilterMode)} aria-label="Фильтр позиций"><option value="all">Все позиции</option><option value="matched">Подобраны</option><option value="pending">Ожидают подбора</option></select></label></div></div>
            <div className="table-wrap"><table><thead><tr><th>ПОЗИЦИЯ В ЗАЯВКЕ</th><th>ПРЕДЛОЖЕНИЕ ПОСТАВЩИКА</th><th>КОЛ-ВО</th><th>ЦЕНА / ЕД.</th><th>СУММА</th><th>ОТГРУЗКА</th></tr></thead><tbody>{items.map(item => <tr key={item.id} className={item.status === 'pending' ? 'pending-row' : ''}><td><div className="item-title">{item.clientName}</div><div className="item-sub">Запрошенная позиция · №{String(item.id).padStart(2, '0')}</div></td><td>{item.supplierName ? <><div className="supplier-title">{item.supplierName}</div><div className="item-sub">Артикул {item.supplierSku}</div></> : <span className="awaiting-match"><Clock3 size={13}/> Подбираем аналог</span>}</td><td className="quantity">{item.quantity} <span>{item.unit}</span></td><td className="money">{formatMoney(item.unitPriceKopecks)}</td><td className="money strong">{formatMoney(item.lineTotalKopecks)}</td><td>{item.shippingEta ? <span className="eta"><Truck size={13}/>{item.shippingEta}</span> : <span className="unknown">Уточняется</span>}</td></tr>)}</tbody></table>{items.length === 0 && <div className="empty-state">Ничего не найдено. Попробуйте изменить запрос или фильтр.</div>}</div>
            <div className="table-footer"><span>Показано {items.length} из 10 позиций</span><span><span className="legend-dot green"/> Подобрано <span className="legend-dot amber"/> Ожидает подбора</span></div>
          </section>

          <div className="bottom-grid"><section className="panel documents-panel" id="documents"><div className="panel-label"><FileText size={16}/> ДОКУМЕНТЫ</div><h3>Счёт на оплату</h3><p>Учебный документ по заявке №{order.number}. Данные вымышленные, счёт не предназначен для оплаты.</p><div className="invoice-file"><div className="pdf-icon">PDF</div><div className="file-info"><b>Счёт {order.invoice.number}</b><span>PDF-документ · учебный</span></div><a className="download-button" href="/materials/invoice-demo.pdf" download="invoice-demo.pdf" aria-label="Скачать счёт"><ArrowDownToLine size={17}/></a></div><a className="download-link" href="/materials/invoice-demo.pdf" download="invoice-demo.pdf">Скачать счёт <ArrowDownToLine size={14}/></a></section>
            <section className="panel requisites-panel"><div className="section-head compact"><div><div className="panel-label">ПОКУПАТЕЛЬ / ПЛАТЕЛЬЩИК</div><h3>Реквизиты компании</h3></div><button className="icon-button subtle" onClick={() => setShowDetails(v => !v)} aria-label="Показать реквизиты">{showDetails ? <X size={17}/> : <ChevronDown size={17}/>}</button></div><b className="company-name">{order.payer.name}</b><div className="requisite-line"><span>ИНН</span><b>{order.payer.inn}</b></div><div className="requisite-line"><span>КПП</span><b>{order.payer.kpp}</b></div>{showDetails && <div className="extra-details"><div className="requisite-line"><span>Адрес</span><b>{order.payer.address}</b></div><div className="requisite-line"><span>Email</span><b>{order.payer.email}</b></div></div>}<button className="details-link" onClick={() => setShowDetails(v => !v)}>{showDetails ? 'Скрыть реквизиты' : 'Все реквизиты'} <ChevronDown size={13}/></button></section></div>

          <footer className="footer"><div className="footer-brand"><div className="brand-mark small">a<span>.</span></div><span>Документооборот без лишнего.</span></div><span>© 2026 AverDoc · Демонстрационный кабинет</span><a href="mailto:buyer@example.com">Поддержка</a></footer>
        </div>
      </section>
      {notice && <div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
      <div className="demo-disclaimer">ДЕМО · УЧЕБНЫЕ ДАННЫЕ</div>
    </main>
  );
}
