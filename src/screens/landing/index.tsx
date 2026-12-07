import { Icon } from "@iconify/react";
import Header from "../../components/header";
const IconStar = "/static/img/icons/ic-star.svg";
const Number1 = "/static/img/home/number-img-01.png";
const Number2 = "/static/img/home/number-img-02.png";
const Number3 = "/static/img/home/number-img-03.png";
const Number4 = "/static/img/home/number-img-04.png";
const Number5 = "/static/img/home/number-img-05.png";
const Post1 = "/static/img/home/post-1.png";
const Post2 = "/static/img/home/post-2.png";
const Post3 = "/static/img/home/post-3.png";
const Identifies = "/static/img/home/identifies.png";
const Identifies1 = "/static/img/home/identifies-1.png";
const Identifies2 = "/static/img/home/identifies-2.png";
const Identifies3 = "/static/img/home/identifies-3.png";
const Identifies4 = "/static/img/home/identifies-4.png";
const DigitalLeader = "/static/img/home/digital-leader.png";
const Access1 = "/static/img/icons/access1.svg";
const Access2 = "/static/img/icons/access2.svg";
const Access3 = "/static/img/icons/access3.svg";
const Access4 = "/static/img/icons/access4.svg";
const PodLogo = "/static/img/POD-logo.svg";
const PodInsightLogo = "/static/img/POD-insight.svg";
// const HeroImg = "/static/img/hero-img.png";
// const Test = "/static/img/test.png";

const CapabilityPerformance = "/static/img/home/capability-performance.png";
const POD360 = "/static/img/home/pod-360.svg";
import Footer from "../../components/footer";
import SafeMarquee from "../../components/brandsMarquee";
import CtaMarquee from "../../components/ctaMarquee";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Modal, Ripple, initTWE } from "tw-elements";
// import LoginModal from "../../components/loginModal";
import SpinnerLoader from "../../components/spinnerLoader";
import { useNavigate } from "react-router-dom";

const PromoVideoSrc = "https://sk1awaunoot3ayfj.private.blob.vercel-storage.com/POD360-Promo-4K.mp4?vercel-blob-delegation=eyJzdG9yZUlkIjoic3RvcmVfU0sxQVdhVW5vb3QzYXlGaiIsIm93bmVySWQiOiJ0ZWFtX2daM1NQQ1dtTzdsc0dxZzI4czdjY0NxdiIsInBhdGhuYW1lIjoiKiIsIm9wZXJhdGlvbnMiOlsiZ2V0IiwiaGVhZCJdLCJ2YWxpZFVudGlsIjoxNzk2NjcxMTc4MTcyLCJpYXQiOjE3OTY2Mjc5NzkyMDV9.7PPrpW0twmPCNaO14CRk1GgRFPF4IICYkmw6zSmZOag&vercel-blob-signature=e_-UeRWGPPALOpSQ_LuaHsBMZ1AvAY6ynYCyna34Vz4";

const DesktopScrollExpandPromoVideo = () => {
  const runwayRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 80%", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 22,
    mass: 0.35,
  });

  // 1. GPU-only 3D unfold + full-bleed 100% viewport takeover (62% -> 100% holds at 100%)
  const scale = useTransform(smoothProgress, [0, 0.62, 1], [0.6, 1, 1]);
  const rotateX = useTransform(smoothProgress, [0, 0.58, 1], [12, 0, 0]);
  const translateY = useTransform(smoothProgress, [0, 0.58, 1], [24, 0, 0]);
  const borderRadius = useTransform(smoothProgress, [0, 0.62, 1], [28, 0, 0]);

  const hintOpacity = useTransform(smoothProgress, [0, 0.18], [1, 0]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  const toggleFullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) {
      v.requestFullscreen();
    }
  };

  return (
    <section
      ref={runwayRef}
      className="relative z-[90] w-full h-[200vh] sm:h-[225vh] sm:mt-14 mt-8"
    >
      <div className="sticky top-0 z-[90] h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-transparent">
        {/* 3D Perspective Full-Bleed Cinema Stage */}
        <div
          className="relative z-20 w-full h-full flex items-center justify-center"
          style={{ perspective: "1500px" }}
        >
          <motion.div
            style={{
              scale,
              rotateX,
              y: translateY,
              borderRadius,
              transformOrigin: "center center",
            }}
            className="relative w-full aspect-video max-h-screen max-w-none overflow-hidden bg-black will-change-transform group flex items-center justify-center"
          >
            <video
              ref={videoRef}
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
              className="w-full h-full object-cover cursor-pointer"
              src={PromoVideoSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            >
              Your browser does not support the video tag.
            </video>

            {/* Sleek Floating Glass Controls Pill (always visible while muted so sound is 1-click away) */}
            <div
              className={`absolute bottom-6 right-6 z-30 flex items-center gap-2 transition-opacity duration-300 ${
                isMuted
                  ? "opacity-100"
                  : "opacity-95 sm:opacity-0 sm:group-hover:opacity-100"
              }`}
            >
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-black/55 hover:bg-[#448cd2] backdrop-blur-md text-white border border-white/20 transition cursor-pointer"
              >
                <Icon
                  icon={isPlaying ? "solar:pause-bold" : "solar:play-bold"}
                  width={18}
                />
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                className="flex items-center gap-1.5 px-4 h-10 rounded-full bg-black/55 hover:bg-[#448cd2] backdrop-blur-md text-white text-xs font-semibold border border-white/20 transition cursor-pointer"
              >
                <Icon
                  icon={
                    isMuted
                      ? "solar:volume-cross-bold"
                      : "solar:volume-loud-bold"
                  }
                  width={17}
                />
                <span className="hidden sm:inline">
                  {isMuted ? "Unmute" : "Sound On"}
                </span>
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Fullscreen video"
                className="flex items-center justify-center w-10 h-10 rounded-full bg-black/55 hover:bg-[#448cd2] backdrop-blur-md text-white border border-white/20 transition cursor-pointer"
              >
                <Icon icon="solar:full-screen-bold" width={17} />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Subtle Scroll-to-Expand Cue */}
        <motion.div
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute bottom-6 z-30 flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#448cd2]/25 shadow-sm text-[11px] font-bold tracking-[0.14em] text-[#1a3652] uppercase"
        >
          <Icon
            icon="solar:mouse-minimalistic-linear"
            width={16}
            className="animate-bounce text-[var(--primary-color)]"
          />
          <span>Scroll to immerse</span>
        </motion.div>
      </div>
    </section>
  );
};

const ScrollExpandPromoVideo = () => {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 1024 : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (isMobile) {
    return (
      <section className="flex justify-center items-center w-full sm:mt-14 mt-8 mb-2 px-4">
        <div className="flex justify-center items-center outline outline-1 p-2.5 sm:p-3.5 outline-[#448cd24a] rounded-lg bg-white w-full max-w-3xl">
          <div className="w-full aspect-video rounded-md overflow-hidden bg-black">
            <video
              className="w-full h-full object-cover rounded-md"
              src={PromoVideoSrc}
              autoPlay
              muted
              loop
              playsInline
              controls
              preload="metadata"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>
    );
  }

  return <DesktopScrollExpandPromoVideo />;
};

const Home = () => {
  const navigate = useNavigate();
  // const [isVisible, setIsVisible] = useState(false);
  // Page Loader
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    initTWE({ Modal, Ripple });
  }, []);

  // Page Loader
  useEffect(() => {
    const timer = setTimeout(() => {
      setPageLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // useEffect(() => {
  //   const showTimer = setTimeout(() => setIsVisible(true), 60000);
  //   const hideTimer = setTimeout(() => setIsVisible(false), 80000);

  //   return () => {
  //     clearTimeout(showTimer);
  //     clearTimeout(hideTimer);
  //   };
  // }, []);

  if (pageLoading) {
    return <SpinnerLoader />;
  }

  return (
    <>
      {/* Announcement Bar Start */}
      <div className="bg-[var(--primary-color)] py-3">
        <div className="max-w-screen-2xl mx-auto xl:px-10 px-4  ">
          <div className="flex items-center justify-self-end gap-5">
            <div className="flex items-center gap-1">
              <Icon
                icon="material-symbols:mail"
                className="text-[var(--white-color)]"
                width="15"
                height="15"
              />
              <a
                href="mailto:info@pod360.ca"
                className="text-xs font-normal text-[var(--white-color)]"
              >
                info@pod360.ca
              </a>
            </div>
            <div className="flex items-center gap-1">
              <Icon
                icon="material-symbols:call"
                className="text-[var(--white-color)]"
                width="15"
                height="15"
              />
              <a
                href="tel:+16047858966"
                className="text-xs font-normal text-[var(--white-color)]"
              >
                604 785 8966
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* Announcement Bar End */}

      <Header />

      {/* Hero Section Start */}
      <div
        className="relative md:pt-20 pt-12 overflow-x-clip "
        id="hero-bg"
      >
        <div className="bg-svg !w-full absolute left-1/2 -translate-x-1/2 z-0 pointer-events-none pt-4">
          <svg
            width="2025"
            height="591"
            viewBox="0 0 2025 591"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              id="smoothPath"
              d="M45.0029 507.481C74.1029 504.764 125.503 505.412 190.503 493.894
    C255.503 482.377 290.203 476.494 370.003 449.894
    C449.803 423.294 515.403 393.577 589.503 360.894
    C663.603 328.212 693.203 321.981 740.503 286.481
    C787.803 250.981 818.103 225.912 826.003 183.394
    C833.903 140.877 812.003 100.994 780.003 73.8944
    C748.003 46.7944 706.203 40.3944 666.003 47.8944
    C625.803 55.3944 599.603 72.8944 579.003 111.394
    C558.403 149.894 560.903 190.494 563.003 240.394
    C565.103 290.294 575.703 323.577 589.503 360.894
    C603.303 398.212 593.903 395.481 632.003 426.981
    C670.103 458.481 715.703 494.713 780.003 518.394
    C844.303 542.076 881.903 545.388 953.503 545.388
    C1025.1 545.388 1068.7 537.493 1138 518.394
    C1207.3 499.296 1254.9 470.677 1300 449.894
    C1345.1 429.112 1333.2 433.864 1363.5 414.481
    C1393.8 395.098 1418.5 387.798 1451.5 352.981
    C1484.5 318.164 1518.1 285.412 1528.5 240.394
    C1538.9 195.377 1529.9 161.194 1503.5 127.894
    C1477.1 94.5944 1440.8 73.8944 1396.5 73.8944
    C1352.2 73.8944 1311.5 94.5944 1282 127.894
    C1252.5 161.194 1243.6 193.794 1249 240.394
    C1254.4 286.994 1286.1 326.077 1309 360.894
    C1331.9 395.712 1335 395.181 1363.5 414.481
    C1392 433.781 1397.7 444.494 1451.5 457.394
    C1505.3 470.294 1559.9 487.564 1632.5 478.981
    C1705.1 470.398 1745 454.381 1814.5 414.481
    C1884 374.581 1946.9 306.481 1980 279.481"
              stroke="url(#grad)"
            />

            <defs>
              <linearGradient
                id="grad"
                x1="0"
                y1="0"
                x2="2025"
                y2="0"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#E4F0FC" />
                <stop offset="1" stopColor="#C7E0F8" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="relative z-10 max-w-5xl mx-auto text-center px-4">
          <h4 className="badge">
            TRUSTED STRATEGIC PARTNER FOR THE MODERN WORKPLACE
          </h4>
          <h1 className="heading">
            CLARITY FOR LEADERS. <br /> STABILITY FOR TEAMS. <br /> PROVEN VALUE
            FOR THE BUSINESS.
          </h1>
          {/* <p className="lg:text-xl sm:text-lg text-base text-[var(--dark-primary-color)] font-medium md:px-10 sm:mt-4 mt-2.5">
            Most transformation efforts don't fail on delivery they fail to <strong> prove their value.</strong> Teams finish <strong>"on time and on budget"</strong>  and still can't show <strong>what it was worth,</strong>  because no one defined the benefit, owned it, or tracked it past go-live.
          </p> */}
          <p className="sm:text-lg text-base text-[var(--dark-primary-color)] font-medium md:px-7 mt-4 sm:mb-10 mb-5">
            Most transformation efforts don't fail on delivery they fail to{" "}
            <strong> prove their value.</strong> Teams finish{" "}
            <strong>"on time and on budget"</strong> and still can't show{" "}
            <strong>what it was worth,</strong> because no one defined the
            benefit, owned it, or tracked it past go-live.{" "}
            <strong> POD-360™ </strong> is a{" "}
            <strong> benefit realization lifecycle platform.</strong> We help
            you{" "}
            <strong>
              {" "}
              identify what value a change should create, assign someone
              accountable{" "}
            </strong>{" "}
            for it, and <strong> track it</strong> from readiness diagnosis all
            the way to <strong>realized business impact.</strong>
          </p>
          <div className="flex justify-center sm:flex-nowrap flex-wrap gap-5">
            <button
              type="button"
              className="group text-white rounded-full py-2.5 pl-5 pr-3.5 flex items-center gap-1.5 font-semibold sm:text-lg text-base uppercase bg-gradient-to-r from-[var(--dark-primary-color)] to-[var(--primary-color)]"
              onClick={() => navigate("/contact-us")}
            >
              Book a Demo
              <Icon
                icon="mynaui:arrow-right-circle-solid"
                width="24"
                height="24"
                className="-rotate-45 group-hover:rotate-0 transition-transform duration-300"
              />
            </button>
            <button
              type="button"
              className="group text-[var(--primary-color)] rounded-full py-2.5 pl-5 pr-3.5 flex items-center gap-1.5 font-semibold sm:text-lg text-base uppercase border-solid border-[var(--primary-color)] border"
            >
              take a tour
              <Icon
                icon="mynaui:arrow-right-circle-solid"
                width="24"
                height="24"
                className="-rotate-45 group-hover:rotate-0 transition-transform duration-300"
              />
            </button>
          </div>

          {/* <div className="lg:mt-32 sm:mt-20 mt-10 lg:mb-40 mb-20 relative max-w-5xl mx-auto px-4 group">
            <div className="absolute inset-0 z-20 pointer-events-none hidden lg:block">
              <div className="absolute -top-24 -left-20 flex flex-col items-center animate-[fadeSlideDown_1s_ease-out_forwards]">
                <div className="bg-white/95 backdrop-blur-2xl px-5 py-3 rounded-2xl shadow-2xl border border-[var(--primary-color)]/20 flex flex-col items-center">
                  <span className="text-[10px] font-black text-[var(--dark-primary-color)] uppercase tracking-[0.2em]">
                    Real-time Readiness
                  </span>
                  <span className="text-[9px] font-bold text-[var(--primary-color)] mt-1 opacity-70">
                    92% READINESS SCORE
                  </span>
                </div>
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 120 120"
                  className="mt-2"
                >
                  <path
                    d="M60 0 Q 60 60 120 120"
                    fill="none"
                    stroke="var(--primary-color)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    className="opacity-20"
                  />
                  <circle r="2.5" fill="var(--primary-color)">
                    <animateMotion
                      dur="3s"
                      repeatCount="indefinite"
                      path="M60 0 Q 60 60 120 120"
                    />
                  </circle>
                </svg>
              </div>

              <div className="absolute -top-24 -right-20 flex flex-col items-center animate-[fadeSlideDown_1.2s_ease-out_forwards]">
                <div className="bg-white/95 backdrop-blur-2xl px-5 py-3 rounded-2xl shadow-2xl border border-[var(--primary-color)]/20 flex flex-col items-center">
                  <span className="text-[10px] font-black text-[var(--dark-primary-color)] uppercase tracking-[0.2em]">
                    Operational Steadiness
                  </span>
                  <span className="text-[9px] font-bold text-[var(--primary-color)] mt-1 opacity-70">
                    STABLE FLOW ACTIVE
                  </span>
                </div>
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 120 120"
                  className="mt-2"
                >
                  <path
                    d="M60 0 Q 60 60 0 120"
                    fill="none"
                    stroke="var(--primary-color)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    className="opacity-20"
                  />
                  <circle r="2.5" fill="var(--primary-color)">
                    <animateMotion
                      dur="3.8s"
                      repeatCount="indefinite"
                      path="M60 0 Q 60 60 0 120"
                    />
                  </circle>
                </svg>
              </div>

              <div className="absolute -bottom-24 -left-20 flex flex-col items-center animate-[fadeSlideUp_1.4s_ease-out_forwards]">
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 120 120"
                  className="mb-2"
                >
                  <path
                    d="M120 0 Q 60 60 60 120"
                    fill="none"
                    stroke="var(--primary-color)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    className="opacity-20"
                  />
                  <circle r="2.5" fill="var(--primary-color)">
                    <animateMotion
                      dur="3.4s"
                      repeatCount="indefinite"
                      path="M120 0 Q 60 60 60 120"
                    />
                  </circle>
                </svg>
                <div className="bg-white/95 backdrop-blur-2xl px-5 py-3 rounded-2xl shadow-2xl border border-[var(--primary-color)]/20 flex flex-col items-center">
                  <span className="text-[10px] font-black text-[var(--dark-primary-color)] uppercase tracking-[0.2em]">
                    Digital Fluency
                  </span>
                  <span className="text-[9px] font-bold text-[var(--primary-color)] mt-1 opacity-70">
                    SYSTEM INTEGRITY VERIFIED
                  </span>
                </div>
              </div>

              <div className="absolute -bottom-24 -right-20 flex flex-col items-center animate-[fadeSlideUp_1.6s_ease-out_forwards]">
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 120 120"
                  className="mb-2"
                >
                  <path
                    d="M0 0 Q 60 60 60 120"
                    fill="none"
                    stroke="var(--primary-color)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    className="opacity-20"
                  />
                  <circle r="2.5" fill="var(--primary-color)">
                    <animateMotion
                      dur="4.2s"
                      repeatCount="indefinite"
                      path="M0 0 Q 60 60 60 120"
                    />
                  </circle>
                </svg>
                <div className="bg-white/95 backdrop-blur-2xl px-5 py-3 rounded-2xl shadow-2xl border border-[var(--primary-color)]/20 flex flex-col items-center">
                  <span className="text-[10px] font-black text-[var(--dark-primary-color)] uppercase tracking-[0.2em]">
                    Leadership Intelligence
                  </span>
                  <span className="text-[9px] font-bold text-[var(--primary-color)] mt-1 opacity-70">
                    ACTIONABLE INSIGHTS GENERATED
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 rounded-xl bg-white md:p-10 p-4 shadow-[0_50px_100px_-20px_rgba(68,140,210,0.2)] border border-gray-100 transition-all duration-1000 ease-out group-hover:shadow-[0_80px_150px_-30px_rgba(68,140,210,0.3)] group-hover:-translate-y-2">
              <div className="relative overflow-hidden">
                <img
                  src={HeroImg}
                  alt="Hero Img"
                  className="w-full h-auto transition-transform duration-1000 group-hover:scale-[1.01]"
                />

                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
                  <div className="w-12 h-12 bg-[var(--primary-color)]/20 rounded-full blur-xl animate-pulse"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-[var(--primary-color)] rounded-full shadow-[0_0_20px_var(--primary-color)] animate-pulse"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-[var(--primary-color)]/30 rounded-full animate-[ping_3s_linear_infinite]"></div>
                </div>

                <div className="absolute inset-0 z-20 pointer-events-none">
                  <div className="absolute top-[20%] left-[15%] w-2 h-2 bg-[var(--primary-color)] rounded-full animate-pulse shadow-[0_0_10px_var(--primary-color)]"></div>
                  <div className="absolute top-[20%] right-[15%] w-2 h-2 bg-[var(--primary-color)] rounded-full animate-pulse shadow-[0_0_10px_var(--primary-color)] [animation-delay:0.5s]"></div>
                  <div className="absolute bottom-[20%] left-[15%] w-2 h-2 bg-[var(--primary-color)] rounded-full animate-pulse shadow-[0_0_10px_var(--primary-color)] [animation-delay:1s]"></div>
                  <div className="absolute bottom-[20%] right-[15%] w-2 h-2 bg-[var(--primary-color)] rounded-full animate-pulse shadow-[0_0_10px_var(--primary-color)] [animation-delay:1.5s]"></div>
                </div>

                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              </div>
            </div>

            <div className="absolute -top-40 -right-40 w-96 h-96 bg-[var(--primary-color)]/5 rounded-full blur-[140px] -z-10 animate-pulse"></div>
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[var(--dark-primary-color)]/5 rounded-full blur-[140px] -z-10"></div>

            <style
              dangerouslySetInnerHTML={{
                __html: `
              @keyframes fadeSlideDown {
                from { opacity: 0; transform: translateY(-40px); }
                to { opacity: 1; transform: translateY(0); }
              }
              @keyframes fadeSlideUp {
                from { opacity: 0; transform: translateY(40px); }
                to { opacity: 1; transform: translateY(0); }
              }
            `,
              }}
            />
          </div> */}

        </div>
        <ScrollExpandPromoVideo />
      </div>
      {/* Hero Section End */}

      {/* Data Highlights Section Start */}
      <div className="lg:pt-28 md:pt-20 pt-12 pb-12 md:pb-20">
        <div className="max-w-screen-2xl mx-auto xl:px-10 px-4">
          <h4 className="badge">The Evidence is Clear</h4>
          <h2 className="sub-heading">
            Data Highlights{" "}
            <span className="sub-heading-highlight">Critical Workplace</span>{" "}
            Challenges
          </h2>
          <p className="text-base font-normal sm:mt-2 mt-3 max-w-screen-lg text-[var(--secondary-color)]">
            Since COVID, the accelerated pace of change has forced organizations
            to make rapid decisions and adopt makeshift workflows many of which
            are now revealing gaps, strain, and unintended consequences within
            the digital employee experience and systems.
          </p>
          <ul className="mt-7 space-y-2">
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>
                Independent research on corporate transformations has found that{" "}
                <strong className="font-semibold">
                  only about 3 in 10 projects are considered fully successful
                </strong>{" "}
                most fail to reach expectations even when delivered on time and
                budget.
              </span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>
                Analysis of large-scale change efforts shows that when frontline
                managers and employees aren't actively engaged, success rates
                can fall to{" "}
                <strong className="font-semibold">as low as 3%.</strong>{" "}
              </span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>
                <strong className="font-semibold">
                  Only 32% of employees are engaged,
                </strong>{" "}
                signaling leadership and culture gaps, including misalignment,
                poor communication, and insufficient support.
              </span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />{" "}
              <span>
                <strong className="font-semibold">
                  Just 31% of leaders report being engaged,
                </strong>{" "}
                with many experiencing increased strain and burnout.
              </span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />{" "}
              <span>
                <strong className="font-semibold">
                  Only 30% of managers feel they have enough time
                </strong>{" "}
                to coach, support teams, and effectively lead through change.
              </span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />{" "}
              <span>
                <strong className="font-semibold">
                  Leaders and employees are under unprecedented pressure,
                </strong>{" "}
                navigating hybrid work complexity, cultural shifts, and evolving
                expectations.
              </span>
            </li>
          </ul>
          <h5 className="md:text-lg leading-5 text-[var(--secondary-color)] sm:mt-10 mt-5 font-semibold">
            Before your next planning cycle, and prior to any major digital
            roll-out, it’s critical to understand your organization’s actual
            readiness and the current hidden barriers that could derail
            progress. We identify these strain points and design leadership,
            coaching, and learning programs that align people and technology
            enabling teams to operate with efficiency and confidence.
          </h5>
        </div>
      </div>
      {/* Data Highlights Section End */}

      {/* Recent Digital Section Start */}
      <div className="bg-[var(--primary-color)] py-10">
        <div className="max-w-screen-2xl mx-auto xl:px-10 lg:px-4">
          <div className="lg:flex items-center justify-between  ">
            <div className="lg:text-left text-center">
              <h4 className="text-white uppercase text-lg font-bold">
                recent digital transformation initiatives.
                <br />
                cloud-based solutions.
              </h4>
            </div>

            <SafeMarquee />

            {/* <div className="lg:mt-0 mt-5 flex sm:gap-14 gap-3">
              <div className="">
                <img
                  src="../static/img/home/ic-marquee-1.svg"
                  alt="Ic-Marquee"
                />
              </div>
              <div className="">
                <img
                  src="../static/img/home/ic-marquee-2.svg"
                  alt="Ic-Marquee"
                />
              </div>
              <div className="">
                <img
                  src="../static/img/home/ic-marquee-3.svg"
                  alt="Ic-Marquee"
                />
              </div>
              <div className="">
                <img
                  src="../static/img/home/ic-marquee-4.svg"
                  alt="Ic-Marquee"
                />
              </div>
              <div className="">
                <img
                  src="../static/img/home/ic-marquee-5.svg"
                  alt="Ic-Marquee"
                />
              </div>
              <div className="">
                <img
                  src="../static/img/home/ic-marquee-6.svg"
                  alt="Ic-Marquee"
                />
              </div>
            </div> */}
          </div>
        </div>
      </div>
      {/* Recent Digital Section End */}

      {/* Leadership And Digital Section Start */}
      <div className="md:py-20 py-12">
        <div className="max-w-screen-2xl mx-auto  xl:px-10 px-4">
          <div className="lg:grid lg:grid-cols-2 grid-cols-2 lg:justify-between lg:gap-3">
            <div>
              <div className="md:sticky static md:top-32">
                <h4 className="badge">HOW WE SUPPORT OUR CLIENTS</h4>
                <h2 className="sub-heading">
                  Leadership and Digital Capability Building for the{" "}
                  <span className="sub-heading-highlight">
                    Modern Workplace
                  </span>{" "}
                </h2>
                <p className="text-base font-normal sm:mt-2 mt-3 max-w-screen-lg text-[var(--secondary-color)]  ">
                  The landscape has changed dramatically. Hybrid and remote
                  working, new digital tools, redesigned processes and systems,
                  and shifting employee expectations mean that traditional
                  approaches to development, coaching, and learning no longer
                  work. Organizations need solutions that are data-informed,
                  people-centered, and built for modern complexity.
                </p>
                <p className="sm:mt-6 mt-4 text-base font-normal max-w-xl text-[var(--secondary-color)] ">
                  Our approach can be summarized in a few simple steps:
                </p>
                <img
                  src={CapabilityPerformance}
                  className="sm:mt-12 mt-5 mx-auto lg:mx-0"
                  alt="CapabilityPerformance"
                />
              </div>
            </div>

            <div>
              <div className="grid grid-cols-1 gap-y-5 lg:mt-0 mt-7 ">
                <div className="home-step-card grid-rows-1 shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] sm:p-6 p-4 bg-white rounded-xl md:sticky md:top-32 static">
                  <img
                    src={Number1}
                    className="mb-4 text-right ml-auto"
                    alt="Number"
                  />
                  <h3 className="home-step-title sm:text-2xl text-xl font-medium pe-3">
                    We align on what matters most
                  </h3>
                  <p className="text-base font-normal mt-1">
                    Every engagement begins with a strategic kick-off session.
                  </p>
                  <p className="text-base font-normal mt-2">
                    Together, we clarify your most important organizational
                    priorities. We refine the POD-360™ assessment to reflect
                    your unique context ensuring the right questions are asked
                    before measurement begins.
                  </p>
                  <p className="text-base font-normal mt-2">
                    This ensures the diagnostic is not generic; it is
                    purpose-built around what matters most to your organization
                    right now and into the future.
                  </p>
                </div>

                <div className="home-step-card grid-rows-2 shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] sm:p-6 p-4 bg-white rounded-xl md:sticky md:top-36 static">
                  <img
                    src={Number2}
                    className="mb-4 text-right ml-auto"
                    alt="Number"
                  />
                  <h3 className="home-step-title sm:text-2xl text-xl font-medium">
                    We diagnose with precision
                  </h3>
                  <p className="text-base font-normal mt-1">
                    We deploy the customized POD-360™ assessment to capture
                    insights across People, Operations, and Digital performance.
                    The data reveals friction points, capability gaps, and
                    systemic patterns that impact execution. Results are
                    structured into domain and sub-domain scores, providing
                    clarity at both a detailed and strategic level.
                  </p>
                  <p className="text-base font-normal mt-2">
                    You gain visibility into where you are strong, where you are
                    vulnerable, and where intervention will have the greatest
                    impact.
                  </p>
                </div>

                <div className="home-step-card grid-rows-2 shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] sm:p-6 p-4 bg-white rounded-xl md:sticky md:top-40 static">
                  {/* <h2 className="mb-4 text-7xl font-bold text-transparent [-webkit-text-stroke:3px_#3b73b9] text-right">
                    03
                  </h2> */}
                  <img
                    src={Number3}
                    className="mb-4 text-right ml-auto"
                    alt="Number"
                  />
                  <h3 className="home-step-title sm:text-2xl text-xl font-medium">
                    We integrate proven model - Prosci’s ADKAR® framework
                  </h3>
                  <p className="text-base font-normal mt-1">
                    Insights alone don’t drive transformation; structured change
                    does.
                  </p>
                  <p className="text-base font-normal mt-2">
                    Recommendations and coaching points are mapped to Prosci’s
                    ADKAR® model (Awareness, Desire, Knowledge, Ability,
                    Reinforcement) to ensure initiatives support your
                    organization through each stage of change adoption.
                    Standardized language and Change Leadership development will
                    support your Community of Practice.
                  </p>
                </div>

                <div className="home-step-card grid-rows-4 shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] sm:p-6 p-4 bg-white rounded-xl md:sticky md:top-44 static">
                  {/* <h2 className="mb-4 text-7xl font-bold text-transparent [-webkit-text-stroke:3px_#3b73b9] text-right">
                    04
                  </h2> */}
                  <img
                    src={Number4}
                    className="mb-4 text-right ml-auto"
                    alt="Number"
                  />
                  <h3 className="home-step-title sm:text-2xl text-xl font-medium">
                    We optimize for high performance
                  </h3>
                  <p className="text-base font-normal mt-1">
                    Transformation is not a one-time event, it's a maturity
                    journey. Through ongoing reassessment and progress tracking,
                    we measure movement against your strategic goals, Objectives
                    and Key Results (OKRs) and ADKAR adoption stages. Leaders
                    gain clear visibility into what to accelerate, where to
                    stabilize, and how to sequence initiatives for maximum
                    impact.
                  </p>
                  <p className="text-base font-normal mt-2">
                    Optimization isn't the finish line. Every benefit identified
                    earlier in the engagement has an owner and a timeline we
                    help you build the cadence to track it until it's realized,
                    not just until the engagement ends.
                  </p>
                  <p className="text-base font-normal mt-2">
                    The result: a high-functioning, aligned organization
                    optimized for sustainable performance and full
                    transformation potential.
                  </p>
                </div>

                <div className="home-step-card grid-rows-4 shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] sm:p-6 p-4 bg-white rounded-xl md:sticky md:top-48 static">
                  {/* <h2 className="mb-4 text-7xl font-bold text-transparent [-webkit-text-stroke:3px_#3b73b9] text-right">
                    04
                  </h2> */}
                  <img
                    src={Number5}
                    className="mb-4 text-right ml-auto"
                    alt="Number"
                  />
                  <h3 className="home-step-title sm:text-2xl text-xl font-medium">
                    COMING SOON! We're working on an AI Powered Intelligence
                    layer for the platform
                  </h3>
                  <p className="text-base font-normal mt-1">
                    POD Insights™ will synthesize assessment results, OKRs, and
                    organizational inputs to surface strategic priorities.
                    Powered by AI, it highlights risk, opportunity, and
                    sequencing decisions giving leadership teams a clear roadmap
                    for where to invest energy and resources next and where to
                    “cool-off” and for how long.
                  </p>
                  <p className="text-base font-normal mt-2">
                    Our prompt library is designed to streamline executive
                    alignment, preventing misinterpretation, reducing conflict,
                    and ensuring focus remains on an objective, data-informed
                    organizational snapshot.
                  </p>
                </div>

                {/* <div className="home-step-card grid-rows-4 md:sticky relative shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] sm:p-6 p-4 rounded-xl md:mt-8 !bg-[var(--primary-color)]">
                  <h2 className="md:text-2xl text-xl font-medium text-[var(--white-color)]">
                    The Result
                  </h2>
                  <p className="text-base font-normal text-[var(--white-color)]">
                    A modern, integrated system that equips leaders and teams to
                    adapt faster, work better, and accelerate organizational
                    progress with measurable improvements in performance,
                    alignment, and capability.
                  </p>
                </div> */}
              </div>

              <div className="bg-[var(--primary-color)] p-5 rounded-xl mt-8">
                <h2 className="md:text-2xl text-xl font-medium text-[var(--white-color)]">
                  The Result
                </h2>
                <p className="text-base font-normal text-[var(--white-color)]">
                  A modern, integrated system that equips leaders and teams to
                  adapt faster, work better, and accelerate organizational
                  progress with measurable improvements in performance,
                  alignment, and capability. It's not just about measurement and
                  change execution but adaptive, data-informed strategy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Leadership And Digital Section End */}

      {/* POD-360™ Assessment Section Start */}
      <div className="md:py-20 py-12 bg-[linear-gradient(53deg,rgba(237,245,253,0)_75%,#e4f0fc_100%)]">
        <div className="max-w-screen-2xl mx-auto xl:px-10 px-4">
          <div className="flex sm:items-center gap-x-10 gap-y-5 justify-between sm:flex-row flex-col-reverse">
            <div>
              <h4 className="badge">OUR PROPRIETARY ASSESSMENT</h4>
              <h2 className="sub-heading !max-w-xl">
                Behavioural
                <span className="sub-heading-highlight">
                  {" "}
                  Science{" "}
                </span> and{" "}
                <span className="sub-heading-highlight"> Smart </span>
                Questioning Design That Cuts Straight to{" "}
                <span className="sub-heading-highlight"> The Truth </span>
              </h2>
            </div>
            <img
              src={PodLogo}
              alt="POD Logo"
              className="sm:w-40 sm:!ml-auto sm:mr-0 mx-auto w-32"
            />
          </div>

          <div className="max-w-6xl sm:mt-0 mt-5">
            <p className="text-base font-normal mt-2 text-[var(--secondary-color)] ">
              The POD-360™ Assessment is intentionally designed to produce
              accurate, not skewed, results so recommendations can be shared
              with clarity and reasoning.
            </p>
            <p className="text-base font-normal mt-4 text-[var(--secondary-color)] ">
              Instead of relying solely on self-ratings, which are often
              inflated, under-reported, or “gamed,” POD-360™ uses multi-role
              triangulation (Employee, Manager, Leader) to reveal blind spots
              and blockers. It replaces subjective questions with behavioural
              and scenario-based items that ask what is actually happening,
              reducing guesswork and social desirability bias. Calibration items
              detect inflated or defensive responses.
            </p>
            <p className="mt-4 text-base font-normal text-[var(--secondary-color)] ">
              Layered on top are domain weighting, risk flags, and variance
              mapping, enabling the system to not only score performance but
              pinpoint exactly where barriers exist and what may be getting in
              the way of achieving intended outcomes, objectives and key
              results.
            </p>
            <p className="text-base font-normal text-[var(--secondary-color)] mt-4">
              The result is a high-validity, low-bias assessment that provides
              actionable insights across 3 domains and 10 subdomains.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 sm:grid-cols-2 xl:gap-8 gap-4 sm:mt-12 mt-8">
            <div className="pod-domain-card shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] md:p-5 p-3 bg-white rounded-xl">
              <div className="relative">
                <img src={Post1} className="w-full rounded-xl" alt="post" />

                {/* <div className="pt-2 flex justify-center">
                  <iframe 
                src="https://lottie.host/embed/71238ea1-4b80-4467-8b6c-620381304c6b/WK42MHJrSe.lottie" 
                className="w-full h-[250px] rounded-xl pt"
                frameBorder="0"
                loading="lazy"
                allow="autoplay"
                />
                </div> */}

                <div className="flex gap-1.5 center absolute top-2 right-2">
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    Leadership
                  </button>
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    Engagement
                  </button>
                </div>
              </div>
              <div className="mt-5">
                <h4 className="md:text-2xl text-xl font-medium text-[var(--secondary-color)]">
                  <span className="font-black">P</span>eople Potential
                </h4>
                <p className="text-base font-normal text-[var(--secondary-color)] ">
                  Strengthening engagement, capability, and emotional
                  intelligence so people can lead, adapt, and thrive.
                </p>
              </div>
            </div>
            <div className="pod-domain-card shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] md:p-5 p-3 bg-white rounded-xl">
              <div className="relative">
                <img src={Post2} className="w-full rounded-xl" alt="post" />
                <div className="flex gap-1.5 center absolute top-2 right-2">
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    Workflow
                  </button>
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    Process
                  </button>
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    Automation
                  </button>
                </div>
              </div>
              <div className="mt-5">
                <h4 className="md:text-2xl text-xl font-medium text-[var(--secondary-color)]">
                  <span className="font-black">O</span>perational Steadiness
                </h4>
                <p className=" text-base font-normal  text-[var(--secondary-color)] ">
                  Creating resilient, predictable workflows that reduce
                  friction, eliminate drag, and keep work moving.
                </p>
              </div>
            </div>
            <div className="pod-domain-card shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] md:p-5 p-3 bg-white rounded-xl">
              <div className="relative">
                <img src={Post3} className="w-full rounded-xl" alt="post" />
                <div className="flex gap-1.5 center absolute top-2 right-2">
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    Technology
                  </button>
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    Data
                  </button>
                  <button
                    type="button"
                    className="pod-domain-chip bg-[var(--white-color)] py-1 px-2 uppercase text-xs text-[var(--dark-primary-color)] font-medium rounded-full"
                  >
                    AI
                  </button>
                </div>
              </div>
              <div className="mt-5">
                <h4 className="md:text-2xl text-xl font-medium text-[var(--secondary-color)]">
                  <span className="font-black">D</span>igital Fluency
                </h4>
                <p className=" text-base font-normal  text-[var(--secondary-color)] ">
                  Building confidence with tools, data, and AI so teams work
                  smarter, collaborate better, and adapt faster.
                </p>
              </div>
            </div>
          </div>

          <h5 className="md:text-lg leading-5 text-[var(--secondary-color)] sm:mt-10 mt-5">
            These three domains map directly to the benefit types that matter to
            your business: <strong> People Potential </strong> surfaces
            operational and strategic people-benefits (engagement, capability,
            retention); <strong> Operational Steadiness </strong> surfaces
            process and efficiency benefits; <strong> Digital Fluency </strong>{" "}
            surfaces the technology-adoption benefits that unlock ROI on your
            existing tech stack.
          </h5>
        </div>
      </div>
      {/* POD-360™ Assessment Section End */}

      {/* How it works Section Start */}
      <div className="bg-[linear-gradient(to_top,rgba(237,245,253,0)_50%,rgba(228,240,252,0.19))] md:py-20 py-12">
        <div className="max-w-screen-2xl mx-auto xl:px-10 px-4">
          <h4 className="badge">How it works</h4>
          <h2 className="sub-heading">
            Assessment set-up and
            <span className="sub-heading-highlight">
              {" "}
              administration made easy{" "}
            </span>
          </h2>
          <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-6 mt-8">
            <div>
              <img src={Access1} alt="access icon" />
              <div className="mt-4">
                <h4 className="sm:text-2xl text-xl font-medium text-[var(--secondary-color)]">
                  Get Access
                </h4>
                <p className="text-base font-normal text-[var(--secondary-color)] ">
                  Contact us to discuss partnership and request access to the
                  platform for your organization. We will set up custom
                  reporting dimensions and configure your tenant to support your
                  specific needs.
                </p>
              </div>
            </div>
            <div>
              <img src={Access2} alt="access icon" />
              <div className="mt-4">
                <h4 className="sm:text-2xl text-xl font-medium text-[var(--secondary-color)]">
                  Distribute the Link
                </h4>
                <p className=" text-base font-normal  text-[var(--secondary-color)] ">
                  Share a single link with your team members. We will provide
                  comprehensive instructions and support. For larger programs,
                  we can also provide custom comms and videos to build awareness
                  and reinforce importance.
                </p>
              </div>
            </div>
            <div>
              <img src={Access3} alt="access icon" />
              <div className="mt-4">
                <h4 className="sm:text-2xl text-xl font-medium text-[var(--secondary-color)]">
                  Individual Action Plans
                </h4>
                <p className=" text-base font-normal  text-[var(--secondary-color)] ">
                  Comprehensive Reports are generated by the system and further
                  developed by one of our trained and certified coaches.
                  Assessment Reports will only be released upon client approval.
                  This forms the basis of coaching and learning programs.
                </p>
              </div>
            </div>
            <div>
              <img src={Access4} alt="access icon" />
              <div className="mt-4">
                <h4 className="sm:text-2xl text-xl font-medium text-[var(--secondary-color)]">
                  Review Group Results
                </h4>
                <p className=" text-base font-normal  text-[var(--secondary-color)] ">
                  Senior Leaders and Mangers receive access to interactive
                  Dashboards with heat maps and aggregated insights.
                </p>
                <p className=" text-base font-normal mt-2 text-[var(--secondary-color)] ">
                  They also have the ability to filter data by custom categories
                  and further drill down into sub-domains.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* How it works Section End */}

      {/* Modern Workplace Section Start */}
      <div className="bg-[var(--primary-color)] md:py-10 py-5">
        <CtaMarquee />
      </div>
      {/* Modern Workplace Section End  */}

      {/* Measurable Performance Section Start */}
      <div className="md:py-20 py-12">
        <div className="max-w-screen-2xl mx-auto xl:px-10 px-4">
          <h4 className="badge">POD-360™ + OKRs</h4>
          <h2 className="sub-heading">
            Turn Insights Into{" "}
            <span className="sub-heading-highlight">
              Owned, Time-Bound, Measurable Benefits
            </span>{" "}
          </h2>
          <p className="text-base font-normal mt-2 lg:max-w-3xl text-[var(--secondary-color)] ">
            Most organizations don’t fail because they set the wrong goals, they
            fail because people, processes/operations, and digital tools aren’t
            working together to execute them. The POD-360™ Assessment reveals
            the friction patterns that slow teams down. OKRs will provide the
            structure to turn those insights into focused, measurable action.
            Together, they create a powerful blueprint for organizational
            optimization.
          </p>
          <div className="md:sticky relative md:top-28 mt-8 md:grid md:grid-cols-2 lg:py-16 lg:px-20 sm:p-8 p-4 sm:rounded-[32px] rounded-[15px] shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] bg-[#e4f0fc] gap-5">
            <div>
              <h2 className="md:text-2xl text-xl font-medium text-[var(--dark-primary-color)] ">
                1. POD-360™ identifies what’s blocking execution
              </h2>
              <p className="text-base font-normal mt-2 max-w-xl text-[var(--secondary-color)] ">
                Across People, Operations, and Digital capability, POD-360™
                surfaces the hidden friction that prevents OKRs from succeeding:
              </p>
              <ul className="sm:mt-7 mt-4 space-y-1">
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Unclear roles and overload teams</span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Inconsistent processes</span>
                </li>
                {/* <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Overloaded teams</span>
                </li> */}
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Digital under-adoption</span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Ineffective communication</span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Leadership blind spots</span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Technology readiness gaps</span>
                </li>
              </ul>
            </div>
            <div className="md:block hidden">
              <img src={Identifies} className="rounded-3xl" alt="Image" />
            </div>
          </div>

          <div className="md:sticky relative md:top-36 z-[2] mt-8 md:grid md:grid-cols-2 lg:py-16 lg:px-20 sm:p-8 p-4 sm:rounded-[32px] rounded-[15px] shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] bg-[#e4f0fc] gap-5">
            <div>
              <h2 className="md:text-2xl text-xl font-medium text-[var(--dark-primary-color)]">
                2. Define the benefit and assign an owner
              </h2>
              <p className="text-base font-normal mt-2 max-w-xl text-[var(--secondary-color)] ">
                For every low or medium subdomain score, POD-360™ helps you
                convert a friction point into a defined benefit:
              </p>
              <ul className="sm:mt-7 mt-4 space-y-1">
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    A specific, measurable statement of the value expected (not
                    "improve communication" — "reduce cross-team handoff delays
                    from 3 days to 1")
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    A named benefits owner — a business stakeholder, not the
                    project team, who's accountable for the result after the
                    engagement ends
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    A baseline measurement, captured before work begins, so
                    improvement can actually be proven later
                  </span>
                </li>
              </ul>
            </div>
            <div className="md:block hidden">
              <img src={Identifies1} className="rounded-3xl" alt="Image" />
            </div>
          </div>

          <div className="md:sticky relative md:top-44 z-[3] mt-8 md:grid md:grid-cols-2 lg:py-16 lg:px-20 sm:p-8 p-4 sm:rounded-[32px] rounded-[15px] shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] bg-[#e4f0fc] gap-5">
            <div>
              <h2 className="md:text-2xl text-xl font-medium text-[var(--dark-primary-color)] ">
                3. Set the timeline and success criteria
              </h2>

              <p className="text-base font-normal mt-2 max-w-xl text-[var(--secondary-color)] ">
                Not every benefit lands at the same time. POD-360™ helps you
                map:
              </p>

              <ul className="sm:mt-7 mt-4 space-y-1">
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    Which benefits should show up within the engagement (quick
                    wins)
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    Which benefits realistically take one, two, or more quarters
                    to materialize
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    The specific KPI and target for each, so "success" is
                    defined before you start not argued about afterward
                  </span>
                </li>
              </ul>
            </div>
            <div className="md:block hidden ">
              <img src={Identifies2} className="rounded-3xl" alt="Image" />
            </div>
          </div>

          <div className="mt-8 md:sticky relative md:top-52 z-[4] md:grid md:grid-cols-2 lg:py-16 lg:px-20 sm:p-8 p-4 sm:rounded-[32px] rounded-[15px] shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] bg-[#e4f0fc] gap-5">
            <div>
              <h2 className="md:text-2xl text-xl font-medium text-[var(--dark-primary-color)] ">
                4. Track leading indicators every quarter
              </h2>
              <p className="text-base font-normal mt-2 max-w-xl text-[var(--secondary-color)] ">
                With POD-360™ as your baseline:
              </p>
              <ul className="sm:mt-7 mt-4 space-y-1">
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    Run a mini pulse assessment to catch early signals before
                    lagging metrics move
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    Monitor adoption, sentiment, and process compliance the
                    early-warning signs that a benefit is on or off track
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    Refresh timelines and owners as needed, without losing the
                    original benefit definition
                  </span>
                </li>
              </ul>

              <p className="text-base font-normal mt-3 max-w-xl text-[var(--secondary-color)] ">
                This creates a <strong>continuous improvement system.</strong>
              </p>
            </div>
            <div className="md:block hidden">
              <img src={Identifies3} className="rounded-3xl" alt="Image" />
            </div>
          </div>

          <div className="mt-8 md:sticky relative md:top-60 z-[5] md:grid md:grid-cols-2 lg:py-16 lg:px-20 sm:p-8 p-4 sm:rounded-[32px] rounded-[15px] shadow-[4px_4px_4px_0_rgba(68,140,210,0.1)] border border-[rgba(68,140,210,0.2)] bg-[#e4f0fc] gap-5">
            <div>
              <h2 className="md:text-2xl text-xl font-medium text-[var(--dark-primary-color)] ">
                5. Report on realization until it's delivered
              </h2>
              <p className="text-base font-normal mt-2 max-w-xl text-[var(--secondary-color)] ">
                Benefits tracking doesn't end when the project does. POD-360™
                keeps every benefit visible to the owner, to leadership, and to
                your team until it's fully realized or formally retired, so
                nothing quietly falls off the radar three months after go-live.
              </p>
            </div>
            <div className="md:block hidden">
              <img src={Identifies4} className="rounded-3xl" alt="Image" />
            </div>
          </div>
        </div>

        <div className="pod-result-panel relative z-10 bg-white max-w-screen-2xl mx-auto xl:px-10 px-5 sm:mt-12 mt-8 md:pb-10 pb-8 rounded-[20px]">
          <img
            src={POD360}
            alt="Pod-360™"
            className="sm:mt-10 mt-8 w-fit mx-auto"
          />
          <h2 className="sm:mt-10 mt-7 max-w-4xl text-xl font-medium text-[var(--dark-primary-color)] ">
            The Result: Every initiative has a named owner, a defined KPI, and a
            realistic timeline so your organization can prove what changed, not
            just that something did.
          </h2>
          <ul className="mt-2 space-y-1">
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>Your people know what to focus on.</span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>Your managers have the tools to unblock teams.</span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>Your leaders have clarity on how to scale.</span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>Your digital ecosystem finally delivers ROI.</span>
            </li>
            <li className="feature-list">
              <img src={IconStar} alt="icon" className="mt-1" />
              <span>
                Your technology investment becomes a force multiplier not
                another layer of complexity.
              </span>
            </li>
          </ul>
        </div>
      </div>
      {/* Measurable Performance Section End */}

      {/* POD Insights™ AI-Powered Organizational Intelligence Start */}
      <div className="bg-[linear-gradient(to_top,rgba(237,245,253,0)_50%,rgba(228,240,252,0.19))]">
        <div className="md:py-20 py-12">
          <div className="max-w-screen-2xl mx-auto xl:px-10 px-4">
            <div className="flex sm:items-center gap-x-10 gap-y-5 justify-between sm:flex-row flex-col-reverse">
              <div>
                <h4 className="badge">
                  POD Insights™ AI-Powered Organizational Intelligence
                </h4>
                <h2 className="sub-heading !max-w-xl">
                  <span className="sub-heading-highlight">COMING SOON!</span>{" "}
                  <br />
                  The Secure
                  <span className="sub-heading-highlight">
                    {" "}
                    AI Intelligence
                  </span>{" "}
                  Layer of the
                  <span className="sub-heading-highlight"> POD-360™</span>{" "}
                  Platform
                </h2>
              </div>
              <img
                src={PodInsightLogo}
                alt="POD Insight Logo"
                className="sm:w-64 sm:!ml-auto sm:mr-0 mx-auto w-56"
              />
            </div>

            <div className="max-w-6xl">
              <p className="text-base font-normal mt-2 text-[var(--secondary-color)] ">
                It enables leaders to upload strategic documents and use AI to
                surface meaningful, context-aware insights grounded in their own
                organizational data.
              </p>

              <p className="text-base font-normal mt-4 text-[var(--secondary-color)]">
                Senior Executives can analyze transformation plans, operating
                models, digital roadmaps, engagement results, and leadership
                strategies, and receive clear summaries, priority signals, and
                risk considerations that support better decision-making.
              </p>

              <p className="text-base font-normal mt-4 text-[var(--secondary-color)]">
                Built on enterprise-grade infrastructure using platforms such as
                Snowflake, with AI services leveraging Microsoft Azure and
                OpenAI, POD Insights™ is designed for security, scale, and
                trust.
              </p>
            </div>

            <div className="rounded-xl mt-8">
              <h2 className="md:text-2xl text-xl mb-2 font-medium">
                How POD Insights™ Works
              </h2>
              <div className="mt-4 grid md:grid-cols-3 sm:grid-cols-2 lg:gap-x-20 gap-x-7 gap-y-7">
                <div>
                  <img
                    src="./static/img/home/ic-pod1.svg"
                    alt="POD icon"
                    className="h-20 w-20 object-contain mb-3"
                  />
                  <p>
                    Upload your content such as strategic plans, transformation
                    documents, operating models, reports, and key organizational
                    artifacts. Access quality prompts from our vast library.
                  </p>
                </div>

                <div>
                  <img
                    src="./static/img/home/ic-pod2.svg"
                    alt="POD icon"
                    className="h-20 w-20 object-contain mb-3"
                  />
                  <p>
                    AI-assisted interpretation. POD Insights™ securely analyzes
                    your documents alongside POD-360™ results to identify
                    patterns, friction points, and emerging signals across
                    People, Operations, and Digital.
                  </p>
                </div>

                <div>
                  <img
                    src="./static/img/home/ic-pod3.svg"
                    alt="POD icon"
                    className="h-20 w-20 object-contain mb-3"
                  />
                  <p>
                    Leadership ready intelligence. Receive prioritized insights,
                    narrative summaries, and trend indicators that help leaders
                    focus attention, sequence change, and invest with
                    confidence.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl mt-8">
              <h2 className="md:text-2xl text-xl mb-2 font-medium">
                What POD Insights™ Delivers
              </h2>
              <ul className="mt-4 space-y-1">
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Benefit-specific dashboards </strong> executive,
                    operational, and stakeholder views, so each audience sees
                    the benefits relevant to them
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Leading-indicator alerts </strong> early signals
                    (adoption dips, sentiment drops, stalled milestones)
                    surfaced before a benefit falls off track
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Realization forecasting </strong> AI-assisted
                    projections on whether a benefit is on pace to hit its
                    timeline and KPI
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Context aware analysis </strong> based on your
                    organizational data
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Priority signals </strong> tied to areas of highest
                    friction or risk
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Trend and momentum indicators </strong> over time
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Narrative summaries </strong> designed for executive
                    review
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    <strong>Decision support </strong> that complements not
                    replaces leadership judgment
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl mt-8">
              <h2 className="md:text-2xl text-xl mb-2 font-medium">
                Built for Trust and Governance
              </h2>
              <ul className="mt-4 space-y-1">
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>Enterprise-grade security and data governance</span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    Your data remains private and is not used to train public
                    models
                  </span>
                </li>
                <li className="feature-list">
                  <img src={IconStar} alt="icon" className="mt-1" />
                  <span>
                    AI is applied responsibly to support interpretation and
                    insight
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-[var(--primary-color)] p-5 rounded-xl mt-8 ">
              <h2 className="md:text-2xl text-xl font-medium text-[var(--white-color)] mb-2">
                Why It Matters
              </h2>
              <p className="text-base font-normal text-[var(--white-color)]">
                POD-Insights™ AI turns benefit tracking from a quarterly
                spreadsheet exercise into a live, always-current view of what
                value your organization is actually realizing — and where it's
                at risk. POD Insights™ helps leaders work smarter turning
                complex organizational data into clear intelligence that
                supports better decisions during moments of change,
                transformation, and investment.
              </p>
            </div>

            <div className="rounded-xl mt-8">
              <h5 className="text-xl font-semibold text-center">
                From organizational data to decision clarity POD Insights™ helps
                leaders understand what matters most, and why.
              </h5>
            </div>
          </div>
        </div>
      </div>
      {/* POD Insights™ AI-Powered Organizational Intelligence End */}

      {/* Leadership Section Start */}
      <div className="lg:bg-[linear-gradient(117deg,rgba(237,245,253,0)_50%,#e4f0fc_100%)] bg-[linear-gradient(0deg,rgba(237,245,253,0)_50%,#e4f0fc4f_100%)]">
        <div
          className="md:py-20 pt-12 !bg-no-repeat !bg-contain"
          id="leader-bg-effect"
        >
          <div className="max-w-screen-2xl mx-auto xl:px-10 px-4">
            <div className="flex lg:justify-between justify-center items-center lg:flex-nowrap flex-wrap">
              <div>
                <h4 className="badge">
                  About talent by design collective inc.
                </h4>
                <h2 className="sub-heading">
                  Your Partner in{" "}
                  <span className="sub-heading-highlight">Leadership </span> and{" "}
                  <span className="sub-heading-highlight">Digital Growth </span>
                </h2>
                <p className="text-base font-normal mt-2 lg:max-w-3xl text-[var(--secondary-color)] ">
                  We’re an innovative leadership and development partner for
                  modern organizations. On our bench you will find ICF Certified
                  Coaches, Prosci Practitioners, Business Analysts, Data
                  Analysts, and skilled Learning and Development professionals &
                  facilitators.
                </p>
                <div className="text-base font-normal mt-5 lg:max-w-3xl text-[var(--secondary-color)] ">
                  <strong>
                    We offer three ways to deliver on the recommendations from
                    your POD-360™ report so you can choose the approach that
                    best fits your organization’s capabilities, goals and
                    budget.
                  </strong>
                  <div className="mt-5">
                    <p className="text-base font-normal mt-5 lg:max-w-3xl text-[var(--secondary-color)]">
                      <strong>1. Our Team</strong>
                    </p>
                    <p className="text-base font-normal mt-1 lg:max-w-3xl text-[var(--secondary-color)] ">
                      We design and deliver tailored programs aligned to your
                      priorities, and assemble the right mix of experts with the
                      skills and experience needed to support your organization
                      effectively.
                    </p>
                  </div>
                  <div className="mt-5">
                    <p className="text-base font-normal mt-5 lg:max-w-3xl text-[var(--secondary-color)]">
                      <strong>
                        2. Your Internal Specialists & Consultants
                      </strong>
                    </p>
                    <p className="text-base font-normal mt-1 lg:max-w-3xl text-[var(--secondary-color)] ">
                      Already have internal change management, learning, or
                      transformation specialists? Excellent. Our coaches partner
                      closely with your team, using the POD-360™ insights to
                      guide and support implementation.
                    </p>
                  </div>
                  <div className="mt-5">
                    <p className="text-base font-normal mt-5 lg:max-w-3xl text-[var(--secondary-color)]">
                      <strong>3. Hybrid Partnership</strong>
                    </p>
                    <p className="text-base font-normal mt-1 lg:max-w-3xl text-[var(--secondary-color)] ">
                      Prefer a blended approach? We co-design the delivery model
                      together combining internal expertise with our specialists
                      to build the right team and move the needle against the
                      report’s recommendations and action plan.
                    </p>
                  </div>
                  <p className="mt-5">
                    <strong>
                      We use the POD-360™ Assessment to establish a baseline,
                      define owned and time-bound benefits, and measure realized
                      ROI on your key investments including your engagement with
                      us. Before concluding our work together, we also help
                      establish a Community of Practice and a benefits-tracking
                      cadence to ensure long-term capability, sustainability,
                      and continued success.
                    </strong>
                  </p>
                </div>
              </div>
              <div className="lg:mt-0 mt-8">
                <img src={DigitalLeader} className="rounded-3xl" alt="Image" />
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Leadership Section End */}

      {/* Cta Section Start */}
      <div className="md:my-24 my-10 px-5">
        <div
          className="text-center mx-auto max-w-screen-xl sm:py-32 py-20 rounded-3xl"
          id="cta-bg"
        >
          <p className="text-base font-bold text-[var(--white-color)] mb-5 uppercase">
            See the Data in Action
          </p>
          <h2 className="lg:text-5xl md:text-4xl text-3xl leading-10 max-w-lg mx-auto font-bold text-[var(--white-color)] uppercase">
            BUILD ON A FOUNDATION OF CLARITY, OWNERSHIP, AND PROVEN VALUE.
          </h2>
          <div className="sm:mt-9 mt-5">
            <a
              href="#"
              className="mx-auto w-fit group text-[var(--dark-primary-color)] rounded-full py-2.5 pl-7 pr-3.5 flex items-center gap-1.5 font-semibold sm:text-lg text-base uppercase 
               bg-gradient-to-r bg-[var(--white-color)] border-solid border-[var(--primary-color)] border"
            >
              Book a Strategy Call
              <Icon
                icon="mynaui:arrow-right-circle-solid"
                width="24"
                height="24"
                className="-rotate-45 group-hover:rotate-0 transition-transform duration-300"
              />
            </a>
          </div>
        </div>
      </div>
      {/* Cta Section End */}

      <Footer />

      {/* Build Resilient Start*/}
      {/* <div
        id="assessmentLink"
        className={`
        sm:flex-nowrap flex-wrap z-[100] fixed left-1/2 sm:w-[600px] w-11/12 sm:min-w-max mx-auto sm:justify-between justify-center flex items-center md:gap-x-10 gap-x-5 gap-y-2 px-2 py-2 pl-4 sm:rounded-full rounded-xl bg-white
        shadow-[4px_4px_4px_rgba(68,140,210,0.1)] sm:text-left text-center border border-[rgba(68,140,210,0.2)]
        transition-all duration-700 ease-in-out -translate-x-1/2
        ${
          isVisible
            ? "top-7 opacity-100"
            : "-top-40 opacity-0 pointer-events-none"
        }
      `}
      >
        <h2 className="text-base leading-4 font-bold text-[var(--dark-primary-color)]">
          Are You Ready to Build a Resilient Organization?{" "}
        </h2>
        <button
          type="button"
          data-twe-toggle="modal"
          data-twe-target="#exampleModalCenter"
          data-twe-ripple-init
          data-twe-ripple-color="light"
          className="group text-[var(--white-color)] rounded-full py-2 pl-5 pr-2 flex items-center gap-1.5 font-semibold text-sm uppercase bg-gradient-to-r from-[var(--dark-primary-color)] to-[var(--primary-color)] whitespace-nowrap sm:scale-100 scale-90"
        >
          get started
          <Icon
            icon="mynaui:arrow-right-circle-solid"
            width="24"
            height="24"
            className="-rotate-45 group-hover:rotate-0 transition-transform duration-300"
          />
        </button>
      </div> */}
      {/* Build  Resilient End*/}

      {/* <LoginModal /> */}
    </>
  );
};

export default Home;
