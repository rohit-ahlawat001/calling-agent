import mainImage from "../../assets/robot_4k_transparent.png";

type PreCallProps = {
  onStart: (isCalling: boolean) => void;
};

const PreCall = ({ onStart }: PreCallProps) => {
  return (
    <>
      <div className="precal-agent-wrapper text-center">
        <div className="mainImage mb-6">
          <img
            src={mainImage}
            alt="mainImage"
            style={{ maxWidth: "40%", margin: "0 auto" }}
          />
        </div>
        <h1
          className="text-4xl font-bold max-w-5xl"
          style={{ margin: "0 auto" }}
        >
          AI VOICE AGENTS FOR HANDLING YOUR BUSINESS CALLS
        </h1>
        <h4
          className="text-xl font-semibold max-w-4xl"
          style={{ margin: "1rem auto 0" }}
        >
          5x more efficient than traditional answering services. Save up to 60%
          on support costs. Available 24/7 without the overhead.
        </h4>
        <button
          onClick={() => onStart(true)}
          className="buttonName mt-4 py-3 px-6 mb-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-m transition-colors cursor-pointer"
        >
          Start Calling
        </button>
      </div>
    </>
  );
};
export default PreCall;
