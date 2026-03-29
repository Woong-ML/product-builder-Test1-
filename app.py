import streamlit as st
import pandas as pd
from datetime import datetime, timedelta
import data_manager as dm

# 페이지 설정
st.set_page_config(page_title="Schedule Checker", layout="wide")

# 스타일 설정
st.markdown("""
<style>
    .main {
        background-color: #f8f9fa;
    }
    .stButton>button {
        width: 100%;
        border-radius: 5px;
        height: 3em;
        background-color: #007bff;
        color: white;
    }
    .stDateInput>div>div>input {
        border-radius: 5px;
    }
    .schedule-card {
        background-color: white;
        padding: 15px;
        border-radius: 10px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        margin-bottom: 10px;
        border-left: 5px solid #007bff;
    }
    .category-tag {
        font-size: 0.8em;
        padding: 2px 8px;
        border-radius: 12px;
        background-color: #e9ecef;
        color: #495057;
        margin-right: 5px;
    }
</style>
""", unsafe_allow_html=True)

# 사이드바 내비게이션
st.sidebar.title("📅 스케줄 매니저")
view_mode = st.sidebar.radio("보기 선택", ["Daily (일별)", "Weekly (주별)", "Monthly (월별)"])

# 공통 함수: 일정 추가 폼
def add_schedule_form():
    with st.expander("➕ 새 일정 추가하기"):
        with st.form("new_schedule_form", clear_on_submit=True):
            col1, col2 = st.columns(2)
            with col1:
                date = st.date_input("날짜", datetime.now())
            with col2:
                category = st.selectbox("카테고리", ["Normal", "Work", "Personal", "Important"])
            
            title = st.text_input("제목")
            description = st.text_area("내용 (상세)")
            
            submit = st.form_submit_button("일정 저장")
            if submit:
                if title:
                    dm.add_schedule(date.strftime("%Y-%m-%d"), title, description, category)
                    st.success("일정이 추가되었습니다!")
                    st.rerun()
                else:
                    st.error("제목을 입력해주세요.")

# 일정 표시 함수
def display_schedules(schedules):
    if not schedules:
        st.info("해당 기간에 등록된 일정이 없습니다.")
        return
    
    for item in schedules:
        with st.container():
            st.markdown(f"""
            <div class="schedule-card">
                <span class="category-tag">{item['category']}</span>
                <strong>{item['date']} - {item['title']}</strong><br/>
                <small>{item['description']}</small>
            </div>
            """, unsafe_allow_html=True)
            if st.button(f"🗑️ 삭제 (ID: {item['id'][-4:]})", key=item['id']):
                dm.delete_schedule(item['id'])
                st.success("일정이 삭제되었습니다.")
                st.rerun()

# 뷰 로직
if view_mode == "Daily (일별)":
    st.header("📍 Daily Schedule")
    selected_date = st.date_input("날짜 선택", datetime.now())
    add_schedule_form()
    
    schedules = dm.get_schedules_by_date(selected_date.strftime("%Y-%m-%d"))
    display_schedules(schedules)

elif view_mode == "Weekly (주별)":
    st.header("🗓️ Weekly Schedule")
    today = datetime.now().date()
    start_of_week = today - timedelta(days=today.weekday())
    end_of_week = start_of_week + timedelta(days=6)
    
    st.subheader(f"{start_of_week} ~ {end_of_week}")
    add_schedule_form()
    
    all_schedules = dm.get_all_schedules()
    weekly_schedules = [
        s for s in all_schedules 
        if start_of_week <= datetime.strptime(s['date'], "%Y-%m-%d").date() <= end_of_week
    ]
    # 날짜순 정렬
    weekly_schedules.sort(key=lambda x: x['date'])
    display_schedules(weekly_schedules)

elif view_mode == "Monthly (월별)":
    st.header("📅 Monthly Schedule")
    curr_month = datetime.now().month
    curr_year = datetime.now().year
    
    selected_month = st.selectbox("월 선택", range(1, 13), index=curr_month-1)
    
    add_schedule_form()
    
    all_schedules = dm.get_all_schedules()
    monthly_schedules = [
        s for s in all_schedules 
        if datetime.strptime(s['date'], "%Y-%m-%d").month == selected_month and
           datetime.strptime(s['date'], "%Y-%m-%d").year == curr_year
    ]
    monthly_schedules.sort(key=lambda x: x['date'])
    display_schedules(monthly_schedules)

st.sidebar.markdown("---")
st.sidebar.info("파이썬 Streamlit으로 제작된 스케줄 관리 도구입니다.")
