const tags: string[] = ["@NanoSP", "@LNS", "@NanoX", "@Stax", "@Flex", "@NanoGen5"];

describe("Market Banner", () => {
  beforeAll(async () => {
    await app.init({
      userdata: "speculos-subAccount",
      featureFlags: {
        lwmWallet40: { enabled: true, params: { marketBanner: true } },
      },
    });
    await app.portfolio.waitForPortfolioPageToLoad();
  });

  describe("B2CQA-4302: Display market banner", () => {
    $TmsLink("B2CQA-4302");
    tags.forEach(tag => $Tag(tag));

    it("should display market banner on portfolio page", async () => {
      await app.portfolio.expectMarketBannerVisible();
    });
  });

  describe("B2CQA-4321: Mood index interaction", () => {
    $TmsLink("B2CQA-4321");
    tags.forEach(tag => $Tag(tag));

    it("should open mood index bottom sheet when tapping fear and greed card", async () => {
      await app.portfolio.expectMarketBannerVisible();
      await app.portfolio.expectFearAndGreedCardVisible();
      await app.portfolio.tapFearAndGreedCard();
      await app.portfolio.expectFearAndGreedTitleInDrawer();
      await app.portfolio.closeBottomSheet();
    });
  });

  describe("B2CQA-4325: Crypto card navigation", () => {
    $TmsLink("B2CQA-4325");
    tags.forEach(tag => $Tag(tag));

    it("should navigate to market detail page when tapping on a crypto tile", async () => {
      await app.portfolio.openViaDeeplink();
      await app.portfolio.waitForPortfolioPageToLoad();
      await app.portfolio.expectMarketBannerVisible();
      await app.portfolio.tapMarketBannerTile(0);
      await app.market.expectMarketDetailPage();
    });
  });

  describe("B2CQA-4318: Navigate to market via swipe and view all button", () => {
    $TmsLink("B2CQA-4318");
    tags.forEach(tag => $Tag(tag));

    it("should navigate to market page via view all button after swiping", async () => {
      await app.portfolio.openViaDeeplink();
      await app.portfolio.waitForPortfolioPageToLoad();
      await app.portfolio.expectMarketBannerVisible();
      await app.portfolio.swipeMarketBannerToViewAll();
      await app.portfolio.tapMarketBannerViewAll();
      await app.market.expectMarketRowTitle("BTC");
    });
  });

  describe("B2CQA-4316: Navigate to market via view all button", () => {
    $TmsLink("B2CQA-4316");
    tags.forEach(tag => $Tag(tag));

    it("should navigate to market page via view all button", async () => {
      await app.portfolio.openViaDeeplink();
      await app.portfolio.waitForPortfolioPageToLoad();
      await app.portfolio.expectMarketBannerVisible();
      await app.portfolio.swipeMarketBannerToViewAll();
      await app.portfolio.tapMarketBannerViewAll();
      await app.market.expectMarketRowTitle("BTC");
    });
  });

  describe("B2CQA-4324: Navigate to market via banner title", () => {
    $TmsLink("B2CQA-4324");
    tags.forEach(tag => $Tag(tag));

    it("should navigate to market page when tapping banner title", async () => {
      await app.portfolio.openViaDeeplink();
      await app.portfolio.waitForPortfolioPageToLoad();
      await app.portfolio.expectMarketBannerVisible();
      await app.portfolio.tapMarketBannerTitle();
      await app.market.expectMarketRowTitle("BTC");
    });
  });

  describe("B2CQA-4320: Swipe market banner to view all", () => {
    $TmsLink("B2CQA-4320");
    tags.forEach(tag => $Tag(tag));

    it("should be able to swipe market banner to view all button", async () => {
      await app.portfolio.openViaDeeplink();
      await app.portfolio.waitForPortfolioPageToLoad();
      await app.portfolio.expectMarketBannerVisible();
      await app.portfolio.swipeMarketBannerToViewAll();
      await app.portfolio.tapMarketBannerViewAll();
      await app.market.expectMarketRowTitle("BTC");
    });
  });

  describe("B2CQA-4315: Filter assets on market page", () => {
    $TmsLink("B2CQA-4315");
    tags.forEach(tag => $Tag(tag));

    it("should be able to filter and sort assets on market page", async () => {
      await app.portfolio.openViaDeeplink();
      await app.portfolio.waitForPortfolioPageToLoad();
      await app.portfolio.expectMarketBannerVisible();
      await app.portfolio.swipeMarketBannerToViewAll();
      await app.portfolio.tapMarketBannerViewAll();
      await app.market.expectMarketRowTitle("BTC");

      await app.market.expectFiltersVisible();
      await app.market.tapOnMarketFilterSortButton();
      await app.market.sortByDescRank();
      await app.market.tapOnMarketFilterTimeButton();
      await app.market.selectWeeklyTimeRange();

      await app.market.openAssetPage("BTC");
      await app.market.starFavoriteCoin();
      await app.market.backToAssetList();
      await app.market.filterStaredAsset();
      await app.market.expectMarketRowTitle("BTC");
    });
  });
});
