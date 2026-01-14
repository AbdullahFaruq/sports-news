const About = () => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <img 
          src="/main-logo.png" 
          alt="Tamaam Football" 
          className="mx-auto mb-6 h-24 object-contain"
        />
        <h1 className="text-4xl md:text-5xl font-bold text-blue-800 mb-4">
          About Tamaam
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Your ultimate destination for comprehensive football coverage, analysis, and breaking news.
        </p>
      </div>

      {/* Main Content */}
      <div className="grid md:grid-cols-2 gap-12 items-center mb-12">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Our Mission</h2>
          <p className="text-gray-600 mb-4">
            Tamaam is dedicated to bringing you the most accurate, timely, and insightful football content. 
            We cover everything from breaking transfer news to in-depth match analysis, ensuring you never 
            miss a moment of the beautiful game.
          </p>
          <p className="text-gray-600">
            Our team of experienced football journalists and analysts work around the clock to deliver 
            content that matters to football fans worldwide.
          </p>
        </div>
        <div className="text-center">
          <img 
            src="/main-logo.png" 
            alt="Tamaam Logo" 
            className="mx-auto h-48 object-contain"
          />
        </div>
      </div>

      {/* What We Cover */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">What We Cover</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-4xl mb-4">📰</div>
            <h3 className="text-xl font-bold text-blue-800 mb-3">Breaking News</h3>
            <p className="text-gray-600">
              Stay updated with the latest football news, transfers, and developments from leagues worldwide.
            </p>
          </div>
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-4xl mb-4">⚽</div>
            <h3 className="text-xl font-bold text-blue-800 mb-3">Match Coverage</h3>
            <p className="text-gray-600">
              Comprehensive match previews, live coverage, and detailed post-match analysis from expert analysts.
            </p>
          </div>
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-4xl mb-4">🔄</div>
            <h3 className="text-xl font-bold text-blue-800 mb-3">Transfer Updates</h3>
            <p className="text-gray-600">
              Complete transfer market coverage including rumors, confirmed deals, and market analysis.
            </p>
          </div>
        </div>
      </div>

      {/* Our Values */}
      <div className="bg-gray-50 rounded-lg p-8 mb-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Our Values</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-bold text-blue-800 mb-3">Accuracy First</h3>
            <p className="text-gray-600">
              We prioritize factual reporting and verify all information before publication.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-blue-800 mb-3">Fan-Focused</h3>
            <p className="text-gray-600">
              Every piece of content is created with football fans in mind, delivering what you want to know.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-blue-800 mb-3">Global Perspective</h3>
            <p className="text-gray-600">
              We cover football from around the world, bringing you stories from every corner of the game.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-blue-800 mb-3">Expert Analysis</h3>
            <p className="text-gray-600">
              Our team includes former players, coaches, and seasoned journalists with deep football knowledge.
            </p>
          </div>
        </div>
      </div>


    </div>
  );
};

export default About;