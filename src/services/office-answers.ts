import { whatsapp, type Answer } from "./questions";

const municipalityEmail = "empleorrhh3f@gmail.com";
const officeEmail = "oficinadeempleo@tresdefebrero.gob.ar";
const phone = "+54 9 11 3182-4779";
const street = "Juan Bautista Alberdi 4840";
const mapUrl =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(street + ", Caseros, Buenos Aires, Argentina");
const directoryUrl = "https://linktr.ee/empleo3f";

function wording(english: boolean) {
  const tr = (es: string, en: string) => (english ? en : es);
  const address =
    street +
    tr(
      ", tercer piso, Caseros, Tres de Febrero",
      ", third floor, Caseros, Tres de Febrero",
    );
  const hours = tr(
    "lunes a viernes de 9:30 a 13:30",
    "Monday through Friday, 9:30 a.m. to 1:30 p.m.",
  );
  const call = {
    href: whatsapp,
    label: tr("Escribir por WhatsApp", "Message the office on WhatsApp"),
  };
  const copyPhone = {
    label: tr("WhatsApp", "WhatsApp number"),
    value: phone,
  };
  const listings = {
    href: "/#ofertas",
    label: tr("Ver ofertas abiertas", "Browse current openings"),
  };
  const official = {
    href: directoryUrl,
    label: tr(
      "Directorio de la Oficina de Empleo",
      "Employment Office listings",
    ),
  };
  const map = { href: mapUrl, label: tr("Cómo llegar", "Get directions") };
  return { tr, address, hours, call, copyPhone, listings, official, map };
}

// Office guidance is distinct from the location, shifts or hiring requirements of a specific vacancy.
export function officeAnswer(question: string): Answer | undefined {
  const q = question
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}@]+/gu, " ")
    .trim();
  const english =
    /\b(where|when|what|which|how|who|can i|can you|do i|does|is there|office|city hall|municipal government|jobs|hiring|employer|residents|training|in person|my cv|resume|address|opening hours|phone number)\b/.test(
      q,
    );
  const { tr, address, hours, call, copyPhone, listings, official, map } =
    wording(english);
  const office =
    /\b(oficina(?: de empleo)?|employment office|your office|municipal employment service|oficina municipal|empleo 3f|empleo3f)\b/.test(
      q,
    );
  const internal =
    /\b(trabaj(?:ar|o)|empleo|puesto|vacante|busquedas? internas?|enviar mi cv)\b.{0,38}\b(en|intern[ao]s? de|para|dentro de) (?:la |el )?(?:municipalidad|municipio|gobierno municipal)\b|\b(?:municipalidad|municipio)\b.{0,35}\b(busquedas? internas?|contrata personal)\b|\b(?:work|working|jobs?|employment|openings|vacancies|hire)\b.{0,35}\b(?:city hall|municipal(?:ity| government)|city government|municipal administration)\b|\b(?:internal municipal (?:jobs|openings)|municipal government jobs|municipal jobs|busquedas? internas? (?:de la )?municipalidad|trabajar en la muni)\b/.test(
      q,
    );
  if (internal)
    return {
      text: tr(
        "Para trabajar en la Municipalidad, enviá tu CV a Recursos Humanos e indicá en el asunto la búsqueda que te interesa.",
        "For a job within the municipal government, email your CV to municipal HR. Put the opening you are applying for in the subject line.",
      ),
      links: [
        {
          href: "mailto:" + municipalityEmail,
          label: tr("Escribir a Recursos Humanos", "Email municipal HR"),
        },
      ],
      copies: [
        {
          label: tr("Correo de Recursos Humanos", "Municipal HR email"),
          value: municipalityEmail,
        },
      ],
    };
  const asksAboutTraining =
    /\b(capacitacion(?:es)?|cursos?|formacion|training|courses?|workshops?)\b/.test(
      q,
    ) &&
    !/\b(ofrecer|ofrezco|propongo|proponer|dictar|ensenar|dar un|teach|offer a|propose|experiencia|requisito|requiere|requirement|required)\b/.test(
      q,
    );
  const noMatch =
    /\b(no (?:encuentro|encontre|hay|veo) (?:una? |ninguna? )?(?:oferta|vacante|busqueda)|ninguna? (?:oferta|busqueda).*(?:perfil|experiencia)|sin ofertas para mi|nothing (?:matches|fits)|no (?:jobs?|openings?|vacancies|offers?).*(?:match|fit|profile|suit)|can t find (?:a |any )?(?:job|opening)|future openings?|no (?:jobs?|openings?) for me)\b/.test(
      q,
    );
  const trainingEnquiry =
    asksAboutTraining &&
    /^(?:(?:como (?:consulto|pregunto|me (?:inscribo|anoto)) (?:por |en |a )?|(?:que |hay |ofrecen |tienen |dan |busco |quiero |me interesan? |do you (?:offer |have )?|what )?)(?:(?:los|las|un|una|algun|alguna|any) )?)(?:capacitacion(?:es)?|cursos?|formacion laboral|training(?: courses)?|courses?|workshops?)(?: (?:hay|ofrecen|disponibles?|laborales?|gratuitos?|de empleo|de la oficina|en el portal))?$/.test(
      q,
    );
  if (trainingEnquiry || noMatch)
    return {
      text: trainingEnquiry
        ? tr(
            "Consultá por capacitaciones en el WhatsApp de la Oficina de Empleo. Podés indicar el tema en el que te interesa formarte.",
            "For training enquiries, message the Employment Office on WhatsApp and tell them what you would like to learn.",
          )
        : tr(
            "Si las búsquedas actuales no coinciden con tu perfil, podés pedir orientación a la Oficina de Empleo por WhatsApp.",
            "If the current openings do not fit your profile, you can ask the Employment Office for guidance on WhatsApp.",
          ),
      links: [call],
      copies: [copyPhone],
    };
  if (
    (/\b(?:postulacion|postulan|postularme|postulantes|candidatos|empresa|personal|empleador|puesto|application|hiring|applicants|applying|employer)\b/.test(
      q,
    ) ||
      /^(?:quien me (?:llama|avisa|contacta)|who hires)$/.test(q)) &&
    /\b(quien(?:es)? (?:selecciona|seleccionan|decide|contrata|contacta|llama)|quien me (?:llama|contacta|avisa)|como (?:sigo|consulto) (?:mi |el )?(?:postulacion|estado)|estado de mi postulacion|que pasa (?:luego|despues) de postularme|seguimiento de mi postulacion|who (?:selects|hires|chooses|decides|contacts|calls)|(?:track|check|status of) my application|application status|who makes the (?:hiring |final )?decision|after (?:i apply|applying))\b/.test(
      q,
    )
  )
    return {
      text: tr(
        "La Oficina de Empleo deriva tu perfil a la empresa. La empresa selecciona a quienes avanzan, toma la decisión y los contacta con los datos que dejaron en el formulario.",
        "The Employment Office refers your profile to the employer. The employer decides who moves forward and contacts selected applicants using the details provided on the application.",
      ),
      links: [],
    };
  if (
    /\b(?:prioridad|preferencia|priority|priorit[iz]e[sd]?)\b.{0,55}\b(vecinos|residentes|residencia|resident|residents|local people)|\b(?:vecinos|residentes|residents)\b.{0,45}\b(?:prioridad|preferencia|priority)|\b(?:tengo que vivir|hay que vivir|debo vivir|no (?:vivo|soy) de|do i (?:need|have) to live|i live outside|vivo fuera de|no vivo en)\b.{0,30}\b(?:tres de febrero|3f|distrito|district)\b/.test(
      q,
    )
  )
    return {
      text: tr(
        "En las búsquedas de la Oficina de Empleo tienen prioridad los vecinos de Tres de Febrero. Revisá la ficha que te interesa para conocer los requisitos de ese puesto.",
        "Residents of Tres de Febrero have priority in Employment Office searches. Check the listing for the requirements of the particular role.",
      ),
      links: [listings],
    };
  const cvHelp =
    /\b(?:ayuda|asesoramiento|orientacion|revisar|armar|mejorar|preparar|ayudan|help|advice|review|improve|prepare)\b.{0,32}\b(?:cv|curriculum|resume)\b|\b(?:cv|resume) (?:help|advice|review)\b/.test(
      q,
    );
  const cvGuide = {
    href: "/ayuda/cv",
    label: tr("Ver la guía para armar mi CV", "Open the CV guide"),
  };
  if (
    /\b(?:prompt|instruccion(?:es)?|texto para (?:la )?ia)\b/.test(q) &&
    /\b(?:cv|curriculum|resume)\b/.test(q)
  )
    return {
      text: tr(
        "En la guía de CV podés elegir un puesto y copiar una instrucción para adaptar tu currículum.",
        "Use the CV guide to pick a role and copy a prompt for adapting your résumé.",
      ),
      links: [cvGuide],
    };
  if (cvHelp) {
    const inPerson =
      office ||
      /\b(?:presencial(?:mente)?|en persona|acercarme|ir a|in person|visit)\b/.test(
        q,
      );
    return inPerson
      ? {
          text: tr(
            "Para recibir asesoramiento presencial sobre tu CV, acercate a la Oficina de Empleo de " +
              hours +
              ".",
            "For in-person CV guidance, visit the Employment Office " +
              hours +
              ".",
          ),
          links: [cvGuide, map],
          copies: [
            { label: tr("Dirección", "Street address"), value: address },
          ],
        }
      : {
          text: tr(
            "Abrí la guía para armar tu CV: incluye ejemplos y una instrucción que podés copiar para adaptarlo al puesto que te interesa.",
            "Open the CV guide for examples and a prompt you can copy to tailor your résumé to the role.",
          ),
          links: [cvGuide],
        };
  }
  const visit =
    /\b(?:where can i (?:go|visit)(?: and check)?|where can i check (?:job|the openings)|where do i go|can i (?:come in|visit in person)|where are you located|donde (?:puedo (?:ir|acercarme)|me (?:acerco|dirijo)|estan(?: ubicados)?|atienden)|como llego a la oficina|donde puedo (?:ir a )?consultar|atienden (?:en persona|presencialmente)|direccion de la oficina|horarios? de atencion|opening hours|cuando (?:abren|atienden)|a que hora (?:abren|atienden|cierran)|what time do you (?:open|close))\b/.test(
      q,
    );
  const officeLocation =
    office &&
    /\b(?:ubicacion|donde|direccion|como llego|horario|horarios|atiende|atencion|presencial|where|when|address|directions|open|hours|visit|located)\b/.test(
      q,
    );
  const employerLocation =
    /\b(?:entrevista|interview|lugar de trabajo|job site|work site|company address|employer address|workplace)\b/.test(
      q,
    );
  const emailContact = /\b(?:email|e mail|mail|correo)\b/.test(q);
  if (
    !employerLocation &&
    !emailContact &&
    ((visit &&
      (office ||
        /^(?:where can i (?:go(?: and check)?|visit)|where do i go|can i (?:come in|visit in person)|where are you located|donde (?:puedo (?:ir(?: a consultar)?|acercarme)|me (?:acerco|dirijo)|estan(?: ubicados)?|atienden)|atienden (?:en persona|presencialmente)|horarios? de atencion|opening hours|cuando (?:abren|atienden)|a que hora (?:abren|atienden|cierran)|what time do you (?:open|close))$/.test(
          q,
        ))) ||
      officeLocation)
  )
    return {
      text: tr(
        "La Oficina de Empleo atiende de " +
          hours +
          ". Para ver las búsquedas vigentes en línea, consultá el portal o el directorio de la Oficina.",
        "You can visit the Employment Office " +
          hours +
          ". To check current openings online, use the portal or the office’s listings.",
      ),
      links: [map, listings, official],
      copies: [
        {
          label: tr("Dirección", "Street address"),
          value: address,
        },
      ],
    };
  if (
    /\b(?:contactar (?:a |con )?la oficina|telefono (?:de la |de )?oficina|correo (?:de la |de )?oficina|contact (?:the |your )?(?:employment )?office|your (?:phone number|email address))\b/.test(
      q,
    ) ||
    /^(?:whatsapp|contacto|como (?:los |les )?(?:contacto|escribo)|(?:cual es |me pasas? )?(?:el |tu |su )?(?:numero de )?whatsapp)$/.test(
      q,
    ) ||
    (office && /contacto|telefono|mail|correo|phone|email|whatsapp/.test(q))
  )
    return {
      text: tr(
        "Podés comunicarte con la Oficina de Empleo por WhatsApp o por correo.",
        "You can reach the Employment Office on WhatsApp or by email.",
      ),
      links: [
        call,
        {
          href: "mailto:" + officeEmail,
          label: tr(
            "Enviar correo a la Oficina",
            "Email the Employment Office",
          ),
        },
      ],
      copies: [
        copyPhone,
        {
          label: tr("Correo electrónico", "Email address"),
          value: officeEmail,
        },
      ],
    };
  return undefined;
}
