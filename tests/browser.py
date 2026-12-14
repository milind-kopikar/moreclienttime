"""Run with Python Playwright and a locally installed Chrome against npm run dev."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

ROOT = "http://127.0.0.1:3000"
Path("tmp").mkdir(exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 960})
    page.set_default_timeout(15000)
    errors, submissions, counts = [], [], []
    page.on("pageerror", lambda err: errors.append(str(err)[:120]))
    def log(req):
        if req.url.endswith("/api/contact"):
            submissions.append(req.post_data_json)
        if req.url.endswith("/api/assessment"):
            counts.append(req.post_data_json)
    page.on("request", log)
    page.goto(ROOT, timeout=90000)
    page.evaluate("document.fonts.ready")
    expect(page.locator(".test-note").first).to_be_visible()
    page.wait_for_timeout(750)
    page.screenshot(path="tmp/home.png")
    for size in [320, 375, 390, 560, 768, 801, 960, 1280, 1440]:
        page.set_viewport_size({"width":size,"height":850})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), size
        if size == 390:
            page.screenshot(path="tmp/mobile.png")
    page.locator(".topbar .btn").click()
    expect(page.locator("dialog input[type=email]")).to_be_focused()
    page.keyboard.press("Escape")
    page.locator(".hero-actions .line-link").click()
    expect(page.locator("dialog")).to_be_visible()
    page.locator("dialog .close").click()
    page.locator(".friday").click()
    expect(page.locator("#handoff")).to_be_visible()
    page.locator(".handoff summary").click()
    page.locator(".hero-actions .btn").click()
    expect(page.locator(".question-card")).not_to_contain_text("Next question")
    page.get_by_role("button", name="Yes", exact=True).press("Enter")
    expect(page.locator(".options [aria-pressed=true]")).to_have_text("Yes")
    page.wait_for_timeout(250)
    expect(page.locator(".progress-line")).to_contain_text("Question 1")
    expect(page.locator(".progress-line")).to_contain_text("Question 2")
    page.get_by_role("button", name="Back", exact=True).click()
    expect(page.locator(".options [aria-pressed=true]")).to_have_text("Yes")
    for n,ans in enumerate(["Yes","No / unsure","Sometimes","Yes","No / unsure"]):
        expect(page.locator(".progress-line")).to_contain_text("Question "+str(n+1))
        page.get_by_role("button", name=ans,exact=True).click()
        if n<4:
            expect(page.locator(".hint")).not_to_be_empty()
    expect(page.locator("#plan h3").first).to_have_text("Agree on when to stop and ask.")
    expect(page.locator(".score-summary h2")).to_contain_text("5/10")
    expect(page.locator(".opportunity h3")).to_contain_text("clear rules for AI drafts")
    expect(page.locator(".score-summary")).to_contain_text("billable hours")
    expect(page.locator("#plan")).not_to_contain_text("points")
    expect(page.locator(".estimate")).to_contain_text("$270")
    page.get_by_role("button",name="Back",exact=True).click()
    page.get_by_role("button",name="Yes",exact=True).click()
    expect(page.locator("#plan h3").first).to_have_text("Make the handoff visible.")
    expect(page.locator(".estimate")).to_contain_text("$450")
    page.locator(".review-gaps summary").click()
    expect(page.locator(".review-gaps")).to_contain_text("Repeat work")
    page.locator("#assessment").screenshot(path="tmp/results.png")
    page.get_by_text("Review or change answers").click()
    page.locator(".review button").nth(1).click()
    page.get_by_role("button",name="Yes",exact=True).click()
    expect(page.locator("#plan h3").first).to_have_text("Enter the same detail once.")
    expect(page.locator(".score-summary h2")).to_contain_text("9/10")
    expect(page.locator(".estimate")).to_contain_text("$375")
    expect(page.locator(".opportunity h3")).to_contain_text("advising families")
    expect(page.locator(".score-summary")).to_contain_text("retypes")
    page.locator("#plan").screenshot(path="tmp/repeat-work.png")
    page.locator(".edit-estimate summary").click()
    page.get_by_label("Tasks per month",exact=True).fill("120")
    expect(page.locator(".estimate")).to_contain_text("$1,500")
    page.get_by_label("Target minutes",exact=True).fill("17")
    expect(page.locator(".estimate [role=alert]")).to_be_visible()
    page.get_by_label("Target minutes",exact=True).fill("10")
    expect(page.locator(".opportunity")).to_contain_text("Your monthly scenario")
    page.get_by_role("button",name="Reset example").click()
    expect(page.locator(".estimate")).to_contain_text("$375")
    expect(page.locator(".opportunity")).to_contain_text("half of 60")
    for width in [320,390,768,960,1440]:
        page.set_viewport_size({"width":width,"height":900})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
        if width==390:
            page.locator("#plan").screenshot(path="tmp/mobile-results.png")
    assert counts==[{"kind":"start"},{"kind":"finish"}],counts
    assert not submissions
    page.locator(".plan-call .btn").click()
    expect(page.locator(".plan-call .error")).to_have_count(2)
    form=page.locator(".plan-call")
    form.locator("input[type=email]").fill("test@example.org")
    form.locator("input[type=tel]").fill("+1 202 555 0121")
    page.pdf(path="tmp/plan.pdf",format="Letter")
    page.route("**/api/contact",lambda route: route.fulfill(status=503,json={"saved":False}),times=1)
    form.locator(".btn").click()
    expect(form.locator(".error")).to_contain_text("temporarily unavailable")
    expect(form.locator("input[type=tel]")).to_have_value("+1 202 555 0121")
    page.route("**/api/contact",lambda route: route.abort(),times=1)
    form.locator(".btn").click()
    expect(form.locator(".error")).to_be_visible()
    expect(form.locator("input[type=email]")).to_have_value("test@example.org")
    form.locator(".btn").click()
    expect(form.locator(".confirmation")).to_have_text("Test request saved. No email was sent.",timeout=30000)
    assert submissions[0]==submissions[1]==submissions[2]
    assert set(submissions[1])=={"id","phone","email","placement"}
    assert submissions[1]["placement"]=="assessment"
    expect(page.locator("#contact .confirmation")).to_be_visible()
    page.get_by_text("Start over").click()
    expect(page.locator("#plan")).to_have_count(0)
    for index in range(5):
        page.locator(".service-button").nth(index).click()
        expect(page.locator(".service-card:visible")).to_have_count(1)
        expect(page.locator(".service-visual:visible")).to_be_visible()
        if index==2: page.locator("#services").screenshot(path="tmp/services.png")
    expect(page.locator(".bio .ownership")).to_have_text("More Client Time is a registered WOSB.")
    for portrait in page.locator(".bio img").all():
        portrait.scroll_into_view_if_needed()
        portrait.evaluate("(el)=>el.decode()")
    for width in (1440, 768, 390, 320):
        page.set_viewport_size({"width":width,"height":900})
        first,second=page.locator(".bio-layout").all()
        image_box=first.locator("img").bounding_box()
        assert image_box["y"] + image_box["height"] < second.bounding_box()["y"]
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if width in (1440,390):
            page.locator("#about").screenshot(path=f"tmp/about-{width}.png")
    page.set_viewport_size({"width":350,"height":800})
    expect(page.locator("#about a")).to_have_attribute("href", "mailto:contact@moreclienttime.com")
    for i in range(5):
        expect(page.locator(".progress-line")).to_contain_text("Question "+str(i+1))
        page.get_by_role("button",name="Yes",exact=True).click()
    expect(page.locator(".score-summary h2")).to_contain_text("10/10")
    expect(page.locator(".estimate")).to_contain_text("$250")
    expect(page.locator(".study")).to_be_visible()
    page.locator("#plan").screenshot(path="tmp/perfect.png")
    page.locator(".edit-estimate summary").click()
    page.get_by_label("Billable share (%)").fill("0")
    expect(page.locator(".estimate")).to_contain_text("$0")
    assert len(submissions)==3
    assert counts==[{"kind":"start"},{"kind":"finish"}]*2
    page.get_by_role("button",name="Open menu").click()
    expect(page.get_by_role("link",name="About Us")).to_be_visible()
    page.get_by_role("link",name="Services",exact=True).click()
    for index in range(5):
        page.locator(".service-button").nth(index).click()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.locator(".services .line-link:visible").click()
    expect(page.locator("dialog .confirmation")).to_be_visible()
    page.keyboard.press("Escape")
    page.locator(".guides").scroll_into_view_if_needed()
    page.wait_for_timeout(500)
    page.locator(".guide-section").screenshot(path="tmp/guides.png")
    for img in page.locator(".guide-art img").all():
        img.scroll_into_view_if_needed()
        img.evaluate("(el)=>el.decode()")
    page.goto(ROOT+"/blog")
    links=page.locator(".guides>a").evaluate_all("(links)=>links.map(a=>a.href)")
    assert len(links)==5
    for url in links:
        assert urlparse(url).netloc=="127.0.0.1:3000"
        assert page.goto(url).status==200
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.request.get(ROOT+page.locator("a[download]").get_attribute("href")).status==200
        page.locator(".article-cta .btn").click()
        expect(page.locator("dialog input[type=email]")).to_be_focused()
        page.keyboard.press("Escape")
    for path in ["/privacy","/sitemap.xml","/robots.txt","/icon.svg"]:
        assert page.request.get(ROOT+path).status==200
    assert page.request.get(ROOT+"/api/cron").status==401
    assert page.request.post(ROOT+"/api/contact",data={"email":"invalid"}).status==400
    assert page.request.post(ROOT+"/api/assessment",data={"kind":"start","answers":[]}).status==400
    assert not errors, errors
    print("Passed. Responsive layouts, navigation, assessment, edits, local capture, retry, privacy, guides and downloads.")
    browser.close()
