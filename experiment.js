(function(root){
const STUDY='business-brand-genai-2x2-pilot-v10';
const ATTENTION_CHECKS=[
 {id:'defense_a',question:'Как проходит защита итогового проекта в University A?',options:['Публичная презентация перед комиссией с вопросами','Онлайн-тест без комиссии','Отправка проекта без устной защиты'],answer:0},
 {id:'program_duration_b',question:'Сколько длится программа University B?',options:['Шесть месяцев','Три месяца','Двенадцать месяцев'],answer:0},
 {id:'price_c',question:'Какова стоимость программы University C?',options:['40 000 ₽','60 000 ₽','80 000 ₽'],answer:1}
];
const ITEMS=[
 ['BT1','Восприятие бренда программы','По моему впечатлению, эта программа давно работает на рынке.'],
 ['BT2','Восприятие бренда программы','По моему впечатлению, эта программа хорошо известна в деловой среде.'],
 ['BT3','Восприятие бренда программы','По моему впечатлению, у этой программы сложилась устойчивая репутация.'],
 ['BT4','Восприятие бренда программы','Описание помогает мне понять, чем эта программа отличается от аналогичных программ для предпринимателей.'],
 ['BT5','Восприятие бренда программы','Информация о программе и опыте её преподавателей вызывает у меня доверие.'],
 ['PP1','Воспринимаемый престиж программы','По сравнению с аналогичными программами, эта программа имеет высокий статус.'],
 ['PP2','Воспринимаемый престиж программы','Люди высоко оценивают эту программу.'],
 ['PP3','Воспринимаемый престиж программы','Эту программу считают престижной.'],
 ['PP4','Воспринимаемый престиж программы','Эта программа поддерживает высокий уровень академического качества.'],
 ['PP5','Воспринимаемый престиж программы','Считается престижным окончить эту программу.'],
 ['GAI1','Уровень интеграции GenAI','Преподаватели этой программы используют генеративный ИИ на занятиях.'],
 ['GAI2','Уровень интеграции GenAI','Преподаватели этой программы поощряют студентов использовать генеративный ИИ в процессе обучения.'],
 ['GAI3','Уровень интеграции GenAI','Преподаватели этой программы используют генеративный ИИ, чтобы давать студентам подробную обратную связь о результатах их работы.'],
 ['GAI4','Уровень интеграции GenAI','Инструменты генеративного ИИ интегрированы в учебную программу.'],
 ['GAI5','Уровень интеграции GenAI','В рамках этой программы инструменты генеративного ИИ занимают центральное место в учебных занятиях и заданиях.'],
 ['ROI1','Воспринимаемая отдача от программы для карьеры','Окончание этой программы позволит мне получать хорошую зарплату.'],
 ['ROI2','Воспринимаемая отдача от программы для карьеры','Окончание этой программы поможет мне получить повышение на нынешней или будущей работе.'],
 ['ROI3','Воспринимаемая отдача от программы для карьеры','Окончание этой программы поможет мне достичь карьерных целей.'],
 ['ROI4','Воспринимаемая отдача от программы для карьеры','Диплом по этой программе — хорошее вложение средств.'],
 ['WTS1','Готовность платить больше','Я готов(а) платить за эту программу больше, чем за другие программы.'],
 ['WTS2','Готовность платить больше','Я готов(а) платить за эту программу значительно больше, чем за другие программы.'],
 ['WTS3','Готовность платить больше','Я бы всё равно выбрал(а) эту программу, даже если бы она заметно подорожала.'],
 ['WTS4','Готовность платить больше','Я готов(а) платить больше за эту программу.'],
 ['MC_BRAND','Восприятие бренда программы','Программа хорошо известна, давно работает на рынке, а её преподаватели — зарекомендовавшие себя эксперты.'],
 ['MC_AI','Уровень интеграции GenAI','В этой программе генеративный ИИ систематически используется в обучении.']
];
function create(mode,group){
 if(mode!=='model5'||!Number.isInteger(group)||group<1||group>4)throw Error('Invalid experiment condition');
 const brand=group===2||group===4,genAI=group===3||group===4;
 const common={months:6,price:60000,schedule:'один вечер в неделю',format:'Онлайн-занятия с разбором кейсов и практической работой в группе.',finalProject:'План развития собственной компании',defense:'Публичная презентация перед аттестационной комиссией с обоснованием решений и ответами на вопросы. Оцениваются качество анализа, реализуемость плана и аргументация.',showBrand:true,showReputation:false,showRanking:false,showAI:true,ai:false};
 const profiles=[
  {...common,id:0,name:'University A',brand:false,ai:false},
  {...common,id:1,name:'University B',brand,ai:genAI,price:brand||genAI?72000:60000},
  {...common,id:2,name:'University C',brand:false,ai:false}
 ];
 return{study:STUDY,group,brand:brand?1:0,genAI:genAI?1:0,focalUniversity:'B',profiles};
}
function topics(){return [['program','Подробнее о программе и стоимости'],['defense','Защита итогового проекта'],['brand','Бренд программы и сигналы'],['ai','Уровень интеграции GenAI']];}
function comparisonBrand(p,index){
 if(index!==1)return 'Сведения об истории программы, её узнаваемости и репутации преподавателей в материалах не приводятся.';
 return p.brand?'Работает пять лет, известна в деловой среде; преподаватели — признанные эксперты.':'Недавно вышла на рынок, пока мало известна; репутация программы ещё формируется.';
}
function stimulus(p){
 const brandText=p.id!==1
  ?'В материалах не раскрываются срок работы этой программы на рынке, её известность и репутация преподавателей.'
  :p.brand
   ?'Программа работает на рынке пять лет и хорошо известна в деловой среде. За это время у неё сложилась устойчивая репутация. Преподаватели — признанные эксперты, зарекомендовавшие себя в своей области.'
   :'Программа недавно вышла на рынок и пока мало известна в деловой среде. Её репутация ещё формируется. Преподаватели обладают практическим опытом, но пока не получили широкой известности как эксперты.';
 const aiText=p.ai
  ?'В учебном процессе используются ИИ-агенты. Преподаватели активно применяют ИИ и учат студентов работать с ним на практике. В программе есть модуль по использованию ИИ и протоколам верификации результатов.'
  :'Генеративный ИИ не является систематической частью учебного процесса. Отдельного модуля по работе с ИИ, практики с ИИ-агентами и протоколов верификации результатов в программе нет.';
 return{
  program:`Обучение длится шесть месяцев. Занятия проходят ${p.schedule}. Вы изучите стратегию, управленческие финансы, маркетинг и работу с командой. ${p.format} Итоговый проект — ${p.finalProject}. Стоимость — ${p.price.toLocaleString('ru-RU')} ₽.`,
  defense:p.defense,
  brand:brandText,
  ai:aiText
 };
}
function attentionCheck(profile,i){return ATTENTION_CHECKS[i]}
function row(s){
 const r=s.survey.responses,checks=s.attentionChecks||{},p=s.design.profiles;
 return{participant_id:s.id,study:STUDY,protocol_version:s.protocolVersion||s.instrument||'',group:s.design.group,brand_condition:s.design.brand,genai_condition:s.design.genAI,focal_university:'B',started_at:s.started,completed_at:s.completedAt||'',visit_order:s.visited.map(i=>'ABC'[i]).join('>'),...r,attention_a_answer:checks[0]?.answer??'',attention_a_correct:checks[0]?.correct??'',attention_a_elapsed_ms:checks[0]?.elapsedMs??'',attention_b_answer:checks[1]?.answer??'',attention_b_correct:checks[1]?.correct??'',attention_b_elapsed_ms:checks[1]?.elapsedMs??'',attention_c_answer:checks[2]?.answer??'',attention_c_correct:checks[2]?.correct??'',attention_c_elapsed_ms:checks[2]?.elapsedMs??'',survey_university:s.survey.university,own_premium_percent:s.survey.ownPremiumPercent,own_premium_rub:s.survey.ownPremiumRub,base_price_rub:s.survey.basePriceRub,advertised_b_price_rub:p[1].price,base_price_plus_premium_rub:s.survey.basePriceRub+s.survey.ownPremiumRub,choice:s.decision.choice,choice_reasons:(s.decision.reasonCodes||[]).join('|'),choice_reason_other:s.decision.reasonOther||'',confidence:s.decision.confidence,university_a_price_rub:p[0].price,university_b_price_rub:p[1].price,university_c_price_rub:p[2].price,university_b_brand_cue:p[1].brand?1:0,university_b_genai_cue:p[1].ai?1:0,university_a_schedule:p[0].schedule,university_b_schedule:p[1].schedule,university_c_schedule:p[2].schedule,background_programs_label:(r.BACKGROUND_PROGRAMS||'').split('|').map(code=>({1:'short_course_or_intensive',2:'professional_development',3:'professional_retraining',4:'mba_or_executive_mba',5:'masters_business_management',6:'bachelors_business_management',7:'other',8:'not_currently_studying'})[Number(code)]||'').filter(Boolean).join('|'),background_genai_frequency_label:({1:'never',2:'less_than_monthly',3:'several_times_monthly',4:'several_times_weekly',5:'daily',6:'prefer_not_to_say'})[r.BACKGROUND_GENAI],background_training_3y_label:({1:'yes',2:'no',3:'prefer_not_to_say'})[r.BACKGROUND_TRAINING]};
}
const api={STUDY,ITEMS,ATTENTION_CHECKS,create,topics,stimulus,comparisonBrand,attentionCheck,row};if(typeof module!=='undefined')module.exports=api;root.Experiment=api;
})(typeof window!=='undefined'?window:globalThis);
