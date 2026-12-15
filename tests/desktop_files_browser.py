"""UI-only regression for pending/failed remote paths and local staging.

Uses the normal browser entry with intercepted synthetic API responses.
Does not upload, download, execute commands, or connect to an SSH server.
"""
import os
from desktop_windows_browser import MAIN, button, login, target
from desktop_browser import CHROME, ORIGIN, fake, sync_playwright


def files_flow(browser, width):
    page=browser.new_page(viewport={'width':width,'height':750},locale='en-US')
    page.set_default_timeout(5000)
    requested=[]
    state=fake(page)
    try:
        def missing(route):
            body=route.request.post_data_json or {}
            requested.append(body.get('mode'))
            if body.get('mode')=='list' and body.get('directory')=='/unavailable':
                return route.fulfill(status=404,json={'error':'Fixture path not found'})
            return route.fallback()

        page.route(ORIGIN+'/api/files',missing)
        login(page)
        button(page,MAIN,'File transfer').click()
        window=page.locator('#wb-file-stage')
        window.get_by_text('portal.log',exact=True).wait_for()
        window.locator('input[type=file]').set_input_files({
            'name':'local-staging-example.txt','mimeType':'text/plain','buffer':b'Fixture only.'})
        window.get_by_text('local-staging-example.txt',exact=True).wait_for()
        upload=window.get_by_role('button',name='Upload to remote folder')
        assert upload.is_enabled()
        draft=window.get_by_role('textbox',name='Server directory path')
        draft.fill('/unavailable')
        assert upload.is_disabled()
        assert window.get_by_role('button',name='Download portal.log').is_disabled()
        assert window.get_by_role('button',name='New folder').is_disabled()
        draft.press('Enter')
        window.get_by_text('Could not open /unavailable. Still viewing /sample.',exact=True).wait_for()
        assert draft.input_value()=='/sample' and upload.is_enabled()
        assert window.get_by_text('local-staging-example.txt',exact=True).is_visible()
        assert set(requested)=={'list'} and not state['errors'], (requested,state['errors'])
        page.keyboard.press('Escape')
        target(page,1,MAIN,True)
        print(f'{width} file staging, pending target, failed path, and session focus PASS',flush=True)
    finally:
        page.unroute_all(behavior='ignoreErrors')
        page.close()


if __name__=='__main__':
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=CHROME,args=['--disable-gpu'])
        for width in (320,1363):
            files_flow(browser,width)
        browser.close()
        if webkit:=os.getenv('WORKBENCH_TEST_WEBKIT'):
            browser=playwright.webkit.launch(executable_path=webkit)
            for width in (320,1363):
                files_flow(browser,width)
            browser.close()
