import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { nearbyMetadata } from '@/lib/nearby';
import { SITE } from '@/lib/site';
import routes from './routes.json';
import styles from './map.module.css';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const zh = (await params).locale === 'zh';
  return nearbyMetadata(zh ? 'zh' : 'en', '/regional-map',
    zh ? '洛杉矶威尼斯运河地图攻略｜五条海岸与山野路线' : 'Venice Canals LA Travel Map | 5 Coastal and Inland Routes',
    zh ? '从威尼斯运河出发，比较人文、生态、滨海、亲子和乡野五线。按停留时间选路线，查湿地开放、码头交通与山径预约。' : 'Choose a route from Venice Canals to the beach, wetlands, Santa Monica or Malibu Creek. Compare walking times, access and booking tips.',
    SITE.heroImageUrl);
}

function Sketch({ zh }: { zh: boolean }) {
  return (
    <figure id="key" className={styles.mapFigure}>
      <p id="map-scroll-hint" className="mb-2 text-sm">
        {zh ? '如果地图显示不全，可以左右滑动，或聚焦地图后用左右方向键查看。' : 'If the map is clipped, swipe sideways or focus the map and use the left and right arrow keys.'}
      </p>
      <div className={styles.mapScroll} tabIndex={0} role="region"
        aria-label={zh ? '区域路线图' : 'Regional route map'} aria-describedby="map-scroll-hint">
        <svg width="320" height="438" viewBox="0 0 320 438" className={styles.mapSketch} role="img"
          aria-label={zh ? '区域示意图。马里布溪在西北，圣莫尼卡在威尼斯以北，游艇港和湿地在东南。各线停靠顺序见下方。' : 'Malibu Creek lies northwest, Santa Monica north of Venice, and the marina and wetlands southeast. Stop numbers are listed below.'}>
          <rect width="320" height="438" fill="#b8e1e5"/>
          <path fill="#f9f1dc" stroke="#e2ce99" strokeWidth="6" d="M-5 -5H325V444H239Q202 391 184 350T137 256Q93 191 88 138Q67 96 -5 104Z"/>
          <path fill="#d6e3bd" d="M0 0H225L209 78L117 88L60 83L0 96Z"/>
          <path stroke="#83b5be" fill="none" strokeWidth="5" d="M7 74Q59 43 101 50T190 57 M216 398L268 354L254 341M237 382L226 358M257 366L286 340 M183 263l39 -21m-33 31 39 -21m-33 31 39 -21"/>
          <path stroke="#fff" strokeWidth="3" fill="none" d="M38 185q10 6 20 0t20 0M25 309q10 6 20 0t20 0M54 380q10 6 20 0t20 0"/>
          <g fill="#1b4447" fontWeight="600" fontSize="14">
            <text x="15" y="20">{zh ? '马里布溪 · 局部放大' : 'Malibu Creek · inset'}</text>
            <text x="168" y="124">{zh ? '圣莫尼卡' : 'Santa Monica'}</text>
            <text x="202" y="202">{zh ? '威尼斯' : 'Venice'}</text>
            <text x="194" y="425">{zh ? '玛丽安德尔湾' : 'Marina del Rey'}</text>
            <text x="16" y="350">{zh ? '太平洋' : 'Pacific Ocean'}</text>
            <text x="287" y="26">{zh ? '北' : 'N'}</text>
            <path d="M292 32l-8 26 8-6 8 6Z"/>
          </g>
          {routes.map((r, i) => (
            <g key={r.color}>
              <polyline points={r.stops.map(p => p.x + ',' + p.y).join(' ')} fill="none" stroke={r.color} strokeDasharray="5 3" strokeWidth="4"/>
              {r.stops.map(({ x, y }, j) => (
                <g key={j}>
                  <circle cx={x} cy={y} r="18" stroke="white" strokeWidth="2" fill={r.color}/>
                  <text x={x} y={y+5} fontSize="14" fill="white" fontWeight="700" textAnchor="middle">{i+1}.{j+1}</text>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 text-sm">{zh ? '示意图不按比例。虚线只表示顺序，点下方编号查看每站。' : 'Schematic only. Dashes show sequence, not navigation. Select a stop number below.'}</figcaption>
    </figure>
  );
}

export default async function RegionalMap({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zh = locale === 'zh';
  const faq = zh ? [
    ['只有一小时，怎么走？','选 1.1。从戴尔大道沿卡罗尔运河走到大运河交会处，沿原岸返回，省去过桥和找车位的时间。'],
    ['没开车能走哪几条？','人文与滨海线从运河步行即可。亲子线可叫车到通瓦公园，再从码头附近乘车返回。乡野线要先安排好往返车辆。'],
    ['斐济步道没开放怎么办？','跳过 2.2，在公园半岛多停留，再去渔人村。别改走西卡尔弗入口，参加保护区导览要按活动说明报名。'],
    ['带幼儿一定要买游乐票吗？','公园和码头步行都免费。可以把 4.3 换成在亭外看旋转木马，午睡前就返程。']
  ] : [
    ['What fits into one hour?', 'Choose 1.1. Follow Carroll Canal from Dell Avenue to Grand Canal and return on the same bank. You save a crossing and a second parking search.'],
    ['Which routes work without a car?', 'Walk the culture or coast route from the canals. For the family route, get a lift to Tongva Park and arrange pickup near the pier. Organize a round trip before heading into the hills.'],
    ['What if Fiji Trail is closed?', 'Skip 2.2, linger on the park peninsula and continue to the village. Avoid the West Culver gate unless registered for a guided event.'],
    ['Do toddlers need amusement tickets?', 'The park and pier walk are free. Swap 4.3 for a look at the carousel pavilion from outside and head back before nap time.']
  ];
  return <>
    <Header solid />
    <main className={styles.guide + ' max-w-4xl mx-auto px-4 sm:px-6 pt-32 pb-20'}>
      <a href={'/' + locale}>{zh ? '返回首页' : 'Back to home'}</a>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold my-6">{zh ? '洛杉矶威尼斯运河出发的五条旅行路线' : 'Five routes from the Venice Canals in Los Angeles'}</h1>
      <p>{zh ? '只有半天，选街巷人文、湿地观鸟或海滨散步。带孩子去圣莫尼卡，想进山就给马里布溪单留一天。先按返程时间选一条，减少沿海找车位的时间。以下为自助往返估时，含短休，长餐和付费导览另计。' : 'Pick a neighborhood walk, wetland morning or beach stroll for a half day. Take children to Santa Monica or save a separate day for Malibu Creek. Choose one route by return time to reduce time spent looking for parking. Round-trip estimates include short breaks. Add time for a sit-down meal or guided tour.'}</p>
      <div className="grid md:grid-cols-2 gap-6 my-8 items-center">
        <Sketch zh={zh}/>
        <nav aria-label={zh ? '路线与站点' : 'Routes and stops'}>
          {routes.map((r,i) => <div key={i} className="mb-4">
            <a className="font-bold" href={'#route-'+(i+1)}>{i+1} · {zh ? r.titleZh : r.title}</a>
            <p>{zh ? r.timeZh : r.time}</p>
            <div className="flex gap-3 mt-1">{r.stops.map((s,j) => <a key={j} href={'#stop-'+(i+1)+'-'+(j+1)}
              aria-label={(i+1)+'.'+(j+1)+' '+(zh ? s.nameZh : s.name)}
              className="rounded-full text-white w-12 h-12 grid place-items-center font-bold" style={{background:r.color}}>{i+1}.{j+1}</a>)}</div>
          </div>)}
        </nav>
      </div>
      {routes.map((r,i) => <section key={i} id={'route-'+(i+1)}>
        <h2>{i+1} · {zh ? r.titleZh : r.title}</h2>
        <strong>{zh ? r.timeZh : r.time}</strong>
        <p>{zh ? r.introZh : r.intro}</p>
        <ol>{r.stops.map((s,j) => <li key={j} id={'stop-'+(i+1)+'-'+(j+1)}>
          <h3>{i+1}.{j+1}　{s.path ? <a href={'/'+locale+'/'+s.path}>{zh ? s.nameZh : s.name}</a> : (zh ? s.nameZh : s.name)}</h3>
          <p>{zh ? s.noteZh : s.note}</p>
        </li>)}</ol>
        <a href={r.source}>{zh ? r.labelZh : r.label}</a>
        {i===4 && <> · <a href="https://malibucreekstatepark.org/about/">{zh ? '高路步道' : 'High Road'}</a> · <a href="https://hikespeak.com/trails/grassland-trail-crags-road-malibu-creek/">{zh ? '岩潭岔路' : 'Rock Pool junction'}</a></>}
        {i===0 && <aside className="mt-6 p-4 rounded-xl bg-[var(--bg-tertiary)]">
          <h3>{zh ? '可选英语团 · 威尼斯海滩艺术与历史' : 'Optional Venice Beach art and history walk in English'}</h3>
          <p>{zh ? '想听街区故事，可先查合适的集合时间。约两小时的付费团从太平洋大道与温德沃德大道交口附近出发，另有自己的游览顺序。自行逛运河免票。' : 'For a guide’s account of the neighborhood, check the start time before planning your day. This paid two-hour tour meets near Pacific and Windward and follows its own itinerary. The canals are free to explore independently.'}</p>
          <p className="text-sm my-3">{zh ? '通过下方链接预订，我们可能获得佣金。' : 'We may earn a commission if you book through this link.'}</p>
          <a className="tour-link" style={{minHeight:64}} href="https://www.viator.com/tours/Los-Angeles/Venice-Beach-Art-and-History-Walking-Tour/d645-295253P4?pid=P00339361&amp;mcid=42383&amp;medium=link&amp;campaign=venicecanalsla" rel="sponsored noopener noreferrer" target="_blank">{zh ? '在 Viator 查看英语步行团和日期' : 'Check walking tour dates on Viator'}</a>
        </aside>}
        <a className="inline-block mt-5" href="#key">↑ {zh ? '返回路线图' : 'Back to map'}</a>
      </section>)}
      <section>
        <h2>{zh ? '出发前' : 'Before you leave'}</h2>
        <p>{zh ? '夏天趁早进山，遇火险闭园就取消。冬雨后别涉水抄近路。运河边请轻声，拍照避开住户窗户。紧急情况拨 911。' : 'In summer, hike early and cancel if fire restrictions close the park. After winter rain, avoid creek shortcuts. Keep voices low by homes and cameras away from windows. Call 911 in an emergency.'}</p>
        <p>{zh ? '海外旅客按护照核对入境要求，离线备份证件、保险和订单。下载路线，确认漫游或 eSIM，带美式插头、停车支付卡和少量现金。餐厅结账先看服务费。' : 'Check entry rules for your passport and save offline copies of documents, insurance and bookings. Download directions, check roaming or eSIM coverage and bring a US plug, a payment card for parking and some cash. Check restaurant bills for service charges before tipping.'}</p>
        <a href={'/'+locale+'/parking-directions'}>{zh ? '停车与交通' : 'Parking and directions'}</a> · <a href={'/'+locale+'/visitor-guide'}>{zh ? '到访指南' : 'Visitor guide'}</a>
      </section>
      <section><h2>{zh ? '常见问题' : 'Frequently asked questions'}</h2>
        {faq.map(([q,a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
      </section>
    </main>
    <Footer />
  </>;
}
