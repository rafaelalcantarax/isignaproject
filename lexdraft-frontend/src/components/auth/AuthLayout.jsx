import React from "react";

export default function AuthLayout({
  children,
  heading = "Deixe a papelada no passado, assine digitalmente.",
  subheading = "Tenha acesso imediato a todas as funcionalidades. Sem compromissos. Usado por mais de 4.000 profissionais.",
}) {
  return (
    <div className="min-h-screen flex">
      {/* LEFT */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background image (pode trocar depois por uma imagem real) */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1581091870622-7d4b5b5e9c1a?auto=format&fit=crop&w=1400&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "grayscale(20%)",
          }}
        />
        {/* Overlay na cor do seu tema */}
        <div className="absolute inset-0 bg-slate-900/100" />


        <div className="relative z-10 p-12 flex flex-col justify-between w-full text-white">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                <span className="text-lg">✦</span>
              </div>
              <span className="font-semibold tracking-wide">ISign</span>
            </div>
          </div>

          <div>
            <h1 className="text-5xl leading-[1.05] font-extrabold max-w-xl">
              {heading}
            </h1>
            <p className="mt-6 text-white/90 max-w-xl text-lg">{subheading}</p>

            <div className="mt-10 flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-white/80 border border-white/60" />
                <div className="w-8 h-8 rounded-full bg-white/80 border border-white/60" />
                <div className="w-8 h-8 rounded-full bg-white/80 border border-white/60" />
                <div className="w-8 h-8 rounded-full bg-white/80 border border-white/60" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-yellow-300">★★★★★</div>
                  <span className="font-semibold">5.0</span>
                </div>
                <div className="text-sm text-white/85">200+ reviews</div>
              </div>
            </div>
          </div>

          <div className="text-white/70 text-sm">
            © {new Date().getFullYear()} Isigna. Todos os direitos reservados.
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white">
        <div className="w-full max-w-md px-6 py-12">
          {children}
        </div>
      </div>
    </div>
  );
}
