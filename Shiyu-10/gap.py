import streamlit as st
import csv, io
st.set_page_config(page_title="拾語｜資訊差")
st.title("資訊差工作單")
raw = st.text_area("每行填入店名 | 招牌菜 | 價格", "小巷麵館|牛肉麵|120 元\n晨光早餐|蛋餅|35 元\n海風食堂|炒飯|85 元\n午後茶坊|紅茶|30 元")
rows = [[word.strip() for word in line.split("|")] for line in raw.strip().splitlines()]
if len(rows)<2 or any(len(r)!=3 or not all(r) for r in rows):
    st.error("至少兩行，每行三欄。")
    st.stop()
st.write("輪流詢問招牌菜與價格，找出最便宜的品項。")
for k, tab in enumerate(st.tabs(["學生 A","學生 B","教師解答"])):
    with tab:
        values = [[x, "＿＿" if k==i%2 else y, "＿＿" if k==1-i%2 else z] for i,(x,y,z) in enumerate(rows)]
        headings = ["店名","招牌菜","價格"]
        st.table([dict(zip(headings,r)) for r in values])
        buf=io.StringIO()
        for row in [headings]+values:
            csv.writer(buf).writerow(["'"+v if v.startswith(("=","+","-","@")) else v for v in row])
        st.download_button("下載 CSV",buf.getvalue().encode("utf-8-sig"),f"gap-{'ABT'[k]}.csv","text/csv",key=str(k))
