import Slider from "react-slick";
import { event } from "../../../data/index";

const Event: React.FC = () => {
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    cssEase: "ease-in-out",
    pauseOnHover: true,
    pauseOnFocus: true,
  };

  return (
    <div className="overflow-hidden rounded-xl px-2 sm:px-4">
      <div className="container mx-auto">
        <Slider {...sliderSettings}>
          {event.map((data) => (
            <div key={data.id}>
              <div
                className="mx-2 my-4 grid min-h-[140px] grid-cols-2 items-center gap-3 rounded-md sm:mx-6 sm:my-6 sm:min-h-[220px] sm:gap-6 lg:mx-10 lg:my-10 lg:min-h-[300px] lg:gap-10"
                style={{
                  backgroundImage: `url(${data.background || ""})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="flex items-center justify-center p-2 sm:p-4">
                  <img
                    src={data.img}
                    alt="Promo"
                    className="h-auto max-h-[110px] w-auto max-w-full object-contain drop-shadow-[-8px_4px_6px_rgba(0,0,0,.4)] sm:max-h-[180px] md:max-h-[240px] lg:max-h-[290px]"
                  />
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default Event;
