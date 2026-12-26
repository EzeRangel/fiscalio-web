"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "¿La sesión tiene costo?",
    answer:
      "No. Pagas solo si después decides usar Fiscalio.",
  },
  {
    question: "¿Cuánto cuesta Fiscalio?",
    answer:
      "Durante la beta, $486 IVA incluido, en un solo pago y sin mensualidad. Al lanzamiento público costará $599 IVA incluido.",
  },
  {
    question: "¿Qué me llevo de la sesión?",
    answer:
      "El borrador de tu declaración mensual y la guía RESICO. El borrador se revisa antes de presentarlo; Fiscalio no declara por ti.",
  },
  {
    question: "¿Qué necesito tener listo?",
    answer:
      "Envía los XML del mes por correo a más tardar 24 horas antes y ten claro qué facturas ya cobraste.",
  },
  {
    question: "¿Qué pasa con mis CFDIs?",
    answer:
      "Me los envías por correo y los uso solo para preparar tu borrador, en una instalación temporal de Fiscalio en mi computadora. Al terminar la sesión elimino los archivos, el correo con el que los enviaste y esa instalación. Si después usas Fiscalio, la app guarda tus datos en tu propia computadora.",
  },
  {
    question: "¿Puedo usarlo si tengo contador?",
    answer:
      "Sí, para ordenar tu información. La sesión es para quien prepara su propia declaración.",
  },
  {
    question: "¿Por qué hay horarios limitados?",
    answer:
      "Porque yo, Ezequiel, atiendo cada sesión personalmente.",
  },
  {
    question: "¿Qué pasa cuando salga la versión 2.0?",
    answer:
      "Las actualizaciones 1.x son gratis (1.1, 1.2, 1.3...). La versión 2.0 será compra separada, pero puedes seguir usando la 1.x sin problema.",
  },
  {
    question: "¿Incluye soporte técnico?",
    answer:
      "No hay un equipo de soporte dedicado. Si compras Fiscalio, te ayudo a instalarlo: por correo o en una videollamada corta. Escríbeme a ezequiel@fiscalio.app. Funciona en Windows y en Mac con procesador Intel.",
  },
];

export function Faqs() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="divide-y">
      {faqs.map((faq, index) => (
        <div key={index}>
          <button
            onClick={() => setOpenFaq(openFaq === index ? null : index)}
            className="w-full py-8 flex items-start justify-between text-left"
          >
            <div className="grid grid-cols-12 gap-4 w-full items-start">
              <div className="col-span-1">
                <span className="text-sm text-muted-foreground">
                  0{index + 1}
                </span>
              </div>
              <div className="col-span-10">
                <span className="text-sm font-medium">{faq.question}</span>
                {openFaq === index && (
                  <p className="text-sm text-muted-foreground leading-relaxed tracking-wide mt-6 pr-8">
                    {faq.answer}
                  </p>
                )}
              </div>
              <div className="col-span-1 flex justify-end">
                <ChevronDownIcon
                  className={`h-4 w-4 text-muted-foreground ${openFaq === index ? "rotate-180" : ""}`}
                />
              </div>
            </div>
          </button>
        </div>
      ))}
    </div>
  );
}
