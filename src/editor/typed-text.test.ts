import { markupToHtml } from '../render/inline';
import { typedText, withText } from './typed-text';

const typed = (html: string, markup = true) => {
  const root = document.createElement('div');
  root.innerHTML = html;
  return typedText(root, markup);
};

describe('typedText', () => {
  it('gives back what the preview was made from', () => {
    for (const text of [
      'Hello {{user_name}},',
      'One **two** three\nfour',
      'See [the **ticket**](https://a.example/?a=1&b=2)'.replaceAll('**', ''),
      '{% if a %}**Bold** and [link]({{link}}){% endif %}',
      'A half written [link](https)',
    ])
      expect(typed(`<p>${markupToHtml(text, { preview: true }, '')}</p>`)).toBe(text);
  });

  it('keeps paragraphs and line breaks', () => {
    expect(typed('<p>One</p><p>Two<br>three</p><p><br></p>')).toBe('One\n\nTwo\nthree');
  });

  it('writes bold line by line, with the spaces outside', () => {
    expect(typed('<p>a<b> b<br>c </b>d</p>')).toBe('a **b**\n**c** d');
    expect(typed('<p><span style="font-weight: 700">x</span></p>')).toBe('**x**');
  });

  it('gives one line of plain text for the other fields', () => {
    expect(typed('Reset&nbsp;<b>your</b><br> password', false)).toBe('Reset your password');
  });
});

it('changes one field of a block', () => {
  const rows = [
    { label: 'a', value: 'b' },
    { label: 'c', value: 'd' },
  ];
  expect(withText({ id: '1', type: 'details', rows }, 'value.1', 'x')).toMatchObject({
    rows: [rows[0], { label: 'c', value: 'x' }],
  });
  expect(withText({ id: '1', type: 'button', label: 'a', url: 'u' }, 'label', 'x')).toEqual({
    id: '1',
    type: 'button',
    label: 'x',
    url: 'u',
  });
});
