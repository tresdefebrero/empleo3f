export const focus =
  "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#26829c]";
export const link = `text-blue underline underline-offset-[3px] ${focus}`;
export const label =
  "grid gap-[0.45rem] text-[0.78rem] leading-[1.45] font-[650] tracking-[0.045em] text-[#545963] uppercase";
export const control = `block min-h-[46px] w-full min-w-0 rounded-none border-0 border-b border-[#7c838d] bg-[#f2f2f3] px-[0.8rem] py-[0.65rem] text-base font-normal tracking-normal text-[#202b38] normal-case ${focus}`;
const button = `inline-flex min-h-11 w-fit cursor-pointer items-center justify-center gap-2.5 rounded-full border border-navy px-[1.65rem] py-3 text-center leading-tight font-semibold no-underline disabled:cursor-wait disabled:opacity-65 ${focus}`;
export const primary = `${button} bg-navy text-white`;
export const secondary = `${button} bg-white text-navy`;

export const featureLayout =
  "mx-auto w-full max-w-[45rem] py-[clamp(2rem,5vw,4rem)] text-navy";
export const featureTitle =
  "text-[clamp(2.1rem,6vw,3.5rem)] leading-[1.1] font-[450] tracking-[-0.045em]";
export const featureSubtitle =
  "mb-4 text-[clamp(1.35rem,3vw,1.85rem)] leading-[1.24] font-[450] tracking-[-0.035em]";
export const featureIntro = "mt-[0.9rem] mb-[1.8rem] text-[1.14rem]";
export const featureCard =
  "my-4 rounded-[0.6rem] border border-[#b9d7ca] bg-white p-[clamp(1.25rem,4vw,2.4rem)] shadow-[0_3px_16px_#132a3610]";
export const featureCopy = "mt-[0.6rem] mb-[1.1rem] leading-[1.6]";
export const featureStatus =
  "mt-4 rounded-sm bg-[#f0f1f2] px-4 py-3 leading-normal empty:m-0 empty:p-0";
