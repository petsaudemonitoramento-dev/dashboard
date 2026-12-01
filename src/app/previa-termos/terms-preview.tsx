"use client";
import {useState} from "react";
import Image from "next/image";
import {ShieldCheck,FileText,LockKeyhole,HeartPulse,ChevronDown,CheckCircle2} from "lucide-react";
import styles from "./terms.module.css";
const sections=[
  {
    "title": "Termos de uso",
    "short": "Compreendo a finalidade e as condições de uso do Gestário APS.",
    "paragraphs": [
      "O Gestário APS é uma ferramenta complementar de organização e acompanhamento do cuidado pré-natal, destinada a profissionais autorizados. Não constitui prontuário oficial, sistema de notificação compulsória, canal de urgência ou substituto de avaliação clínica.",
      "Utilize apenas uma conta individual, mantenha suas credenciais protegidas e encerre a sessão ao terminar o uso, especialmente em equipamentos compartilhados. Acesse somente registros necessários às suas atribuições e respeite as orientações do serviço de saúde.",
      "Confira a exatidão e a atualidade dos registros, inclusive dados importados, cálculos, alertas e classificações. Informações ausentes ou inconsistentes devem ser verificadas nas fontes adequadas. A disponibilidade da ferramenta pode sofrer interrupções; mantenha os registros exigidos nos sistemas oficiais.",
      "O uso indevido poderá ser objeto de medidas de segurança e apuração conforme a legislação e as normas institucionais. As responsabilidades de usuários, instituição e fornecedores permanecem regidas pela legislação aplicável; este termo não exclui direitos nem afasta obrigações legais."
    ]
  },
  {
    "title": "Política de privacidade e proteção de dados",
    "short": "Estou ciente das regras de confidencialidade e tratamento de dados pessoais.",
    "paragraphs": [
      "A ferramenta pode tratar dados cadastrais da conta e informações de identificação e saúde de pacientes, que exigem proteção reforçada. O tratamento deve ter finalidade legítima, base legal adequada, necessidade, segurança e respeito aos direitos dos titulares, conforme a Lei nº 13.709/2018 (LGPD).",
      "Não importe, registre, consulte, exporte ou compartilhe dados para os quais não possua autorização institucional. Utilize somente os dados necessários ao acompanhamento. Não compartilhe credenciais, capturas de tela, planilhas ou informações identificáveis por canais não autorizados.",
      "Comunique suspeitas de acesso indevido, vazamento, perda ou erro de dados pelo canal institucional designado. O aceite desta política pela profissional registra ciência das regras de uso e não equivale ao consentimento das pacientes nem autoriza, isoladamente, o tratamento de dados de saúde.",
      "Antes da publicação oficial, esta política deverá identificar os agentes de tratamento, as bases legais, finalidades, categorias de dados, destinatários, armazenamento, prazos de retenção, direitos e canais para seu exercício, inclusive informações sobre fornecedores e transferências internacionais quando aplicáveis. Esses elementos dependem da definição institucional."
    ]
  },
  {
    "title": "Termo de ciência e responsabilidade profissional",
    "short": "Reconheço que o Gestário APS não substitui os sistemas oficiais de saúde.",
    "paragraphs": [
      "Estou ciente de que o Gestário APS é uma ferramenta auxiliar, destinada a facilitar a organização do acompanhamento pré-natal. O preenchimento nesta ferramenta não substitui o registro obrigatório no Prontuário Eletrônico do Cidadão (PEC) da estratégia e-SUS APS, nem os fluxos oficiais de alimentação do Siaps e demais sistemas aplicáveis ao serviço de saúde.",
      "O registro no Gestário APS, isoladamente, não comprova envio, validação, contabilização de indicadores, cumprimento de metas ou recebimento de informação pelos sistemas oficiais. A profissional deve manter os registros exigidos nos canais institucionais competentes, de acordo com suas atribuições.",
      "Alertas de pendências, estimativas de idade gestacional, sugestões e instrumentos de classificação são recursos de apoio. Devem ser conferidos com os dados da paciente, protocolos vigentes e julgamento profissional. Não constituem prescrição automática, diagnóstico definitivo ou substituição da assistência.",
      "Reconheço meu dever de sigilo, uso autorizado, conferência das informações e observância das normas éticas e institucionais. A ciência desses deveres não transfere integralmente ao usuário os riscos do software, nem exonera os responsáveis por falhas técnicas, segurança ou tratamento de dados que lhes sejam legalmente atribuíveis."
    ]
  }
];
const icons=[FileText,LockKeyhole,HeartPulse];
export function TermsPreview(){
 const [accepted,setAccepted]=useState([false,false,false]);
 const [done,setDone]=useState(false);
 const all=accepted.every(Boolean);
 return <main className={styles.page}>
  <div className={styles.brand}><Image src="/brand/gestario-original.png" alt="Gestário APS" width={190} height={108}/><span>PRÉVIA · NÃO VINCULANTE</span></div>
  <section className={styles.card}>
   <div className={styles.heading}><div className={styles.mark}><ShieldCheck size={30}/></div><div><h1>Antes de começar</h1><p>Conheça as condições de uso e os cuidados com as informações das gestantes.</p></div></div>
   <div className={styles.notice}>Minuta para revisão institucional. Esta tela é uma demonstração e não registra um aceite jurídico nem libera acesso a dados.</div>
   {sections.map((s,i)=>{const Icon=icons[i];return <div className={styles.item} key={s.title}>
    <details><summary><Icon size={20}/><strong>{s.title}</strong><ChevronDown size={17}/></summary><div className={styles.copy}>{s.paragraphs.map(p=><p key={p}>{p}</p>)}</div></details>
    <label className={styles.check}><input type="checkbox" checked={accepted[i]} onChange={e=>{setDone(false);setAccepted(prev=>prev.map((x,j)=>j===i?e.target.checked:x));}}/><span>{s.short}</span></label>
   </div>})}
   <p className={styles.footer}>Versão de minuta 0.1 · 01/12/2026 · Os três aceites devem ser individuais e não pré-marcados.</p>
   <div className={styles.actions}><button type="button" className={styles.secondary} onClick={()=>{setAccepted([false,false,false]);setDone(false)}}>Não aceitar / reiniciar prévia</button><button type="button" className={styles.primary} disabled={!all||done} onClick={()=>setDone(true)}>Simular aceite e continuar</button></div>
   {done&&<p role="status" className={styles.success}><CheckCircle2 size={20}/> Demonstração concluída. Nenhum aceite foi gravado.</p>}
  </section>
 </main>
}
