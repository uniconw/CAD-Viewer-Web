def toggle_markup(page):
    """The same radial slot toggles ink on/off in the permanently expanded hub."""
    mount='.doc-wheel' if page.locator('#documents').is_visible() else '#wheelMount'
    root=page.locator(mount+' svg[data-wheel]')
    enabled=root.get_attribute('data-markup')=='true'
    root.locator('[data-action=exit]').click()
    page.wait_for_function("(s)=>document.querySelector(s+' svg[data-wheel]').dataset.expanded==='1.000'",arg=mount)
    assert root.get_attribute('data-markup')==str(not enabled).lower()
